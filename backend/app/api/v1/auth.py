import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database.connection import get_db
from app.models.gmail_account import GmailAccount
from app.services.crypto import decrypt, encrypt
import secrets

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth/gmail", tags=["auth"])
settings = get_settings()

_flow_store: dict[str, Flow] = {}


def _build_flow(state: str | None = None) -> Flow:
    """
    Build a google_auth_oauthlib Flow from env config.
    Centralised so both /authorize and /callback use identical settings.
    """
    flow = Flow.from_client_config(
        client_config={
            "web": {
                "client_id":     settings.google_client_id,
                "client_secret": settings.google_client_secret,
                "auth_uri":      "https://accounts.google.com/o/oauth2/auth",
                "token_uri":     "https://oauth2.googleapis.com/token",
                "redirect_uris": [settings.google_redirect_uri],
            }
        },
        scopes=settings.google_scopes,
        state=state,
    )
    flow.redirect_uri = settings.google_redirect_uri
    return flow


@router.get("/authorize")
async def gmail_authorize(
    reconnect_id: int | None = Query(
        default=None,
        description="Pass an account ID to re-auth an expired account.",
    )
):
    """
    Redirects the browser to Google's consent screen.

    - access_type=offline  => ensures we get a refresh_token
    - prompt=consent       => forces Google to always return a refresh_token,
                             even if the user already authorised before.
                             Without this, re-auth only returns an access_token.
    - include_granted_scopes=true => accumulate scopes across sessions
    """
    state = str(reconnect_id) if reconnect_id else secrets.token_urlsafe(16)
    flow = _build_flow(state=state)

    auth_url, _ = flow.authorization_url(
        access_type="offline",
        prompt="consent",
        include_granted_scopes="true",
    )

    _flow_store[state] = flow
    logger.info("Redirecting to Google consent screen (reconnect_id=%s)", reconnect_id)
    return RedirectResponse(url=auth_url)


@router.get("/callback")
async def gmail_callback(
    code:  str         = Query(..., description="Authorization code from Google"),
    state: str         = Query(default="new"),
    error: str | None  = Query(default=None),
    db:    AsyncSession = Depends(get_db),
):
    """
    Google redirects here after user approves.

    Steps:
      1. Exchange code => tokens
      2. Fetch the authed email address via userinfo API
      3. Encrypt access + refresh tokens
      4. Upsert into gmail_accounts (INSERT or UPDATE)
      5. Redirect browser back to frontend
    """
    if error:
        logger.warning("OAuth denied by user: %s", error)
        return RedirectResponse(url=f"{settings.frontend_url}?oauth_error={error}")

    flow = _flow_store.pop(state, None)
    if not flow:
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state.")
    
    try:
        flow.fetch_token(code=code)
    except Exception as exc:
        logger.error("Token exchange failed: %s", exc, exc_info=True)
        raise HTTPException(status_code=400, detail="OAuth token exchange failed.") from exc

    creds: Credentials = flow.credentials

    if not creds.refresh_token:
        # This happens when prompt=consent was omitted on a previous auth.
        # The /authorize endpoint always sets prompt=consent, so this shouldn't
        # occur in normal flow — log it loudly if it does.
        logger.error(
            "No refresh_token returned for code exchange. "
            "Check that prompt=consent is set in /authorize."
        )
        raise HTTPException(
            status_code=400,
            detail=(
                "Google did not return a refresh token. "
                "Revoke app access at https://myaccount.google.com/permissions "
                "then try connecting again."
            ),
        )

    # ── Fetch email address ───────────────────────────────────────────────────
    try:
        oauth2_service = build("oauth2", "v2", credentials=creds)
        user_info = oauth2_service.userinfo().get().execute()
        email: str = user_info["email"]
    except Exception as exc:
        logger.error("Failed to fetch user info: %s", exc)
        raise HTTPException(status_code=400, detail="Could not retrieve Gmail address.") from exc

    # ── Encrypt tokens ────────────────────────────────────────────────────────
    access_token_enc  = encrypt(creds.token)
    refresh_token_enc = encrypt(creds.refresh_token)

    # ── Upsert into DB ────────────────────────────────────────────────────────
    result = await db.execute(
        select(GmailAccount).where(GmailAccount.email == email)
    )
    account: GmailAccount | None = result.scalar_one_or_none()

    now = datetime.now(timezone.utc)

    if account:
        # Reconnecting an existing account — just overwrite tokens
        account.access_token_enc  = access_token_enc
        account.refresh_token_enc = refresh_token_enc
        account.token_status      = "ACTIVE"
        account.last_refreshed_at = now
        logger.info("Re-authenticated existing account: %s", email)
    else:
        # Brand new account
        account = GmailAccount(
            email=email,
            access_token_enc=access_token_enc,
            refresh_token_enc=refresh_token_enc,
            token_status="ACTIVE",
            last_refreshed_at=now,
        )
        db.add(account)
        logger.info("New Gmail account connected: %s", email)

    return RedirectResponse(url=f"{settings.frontend_url}?oauth_success=1")


@router.delete("/accounts/{account_id}")
async def disconnect_account(
    account_id: int,
    db: AsyncSession = Depends(get_db),
):
    """
    Soft-delete: removes the account row from DB.
    Does NOT revoke the Google token (user can do that at myaccount.google.com).
    """
    result = await db.execute(
        select(GmailAccount).where(GmailAccount.id == account_id)
    )
    account = result.scalar_one_or_none()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    await db.delete(account)
    logger.info("Disconnected account id=%s email=%s", account_id, account.email)
    return {"detail": f"Account {account.email} disconnected."}