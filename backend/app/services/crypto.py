from cryptography.fernet import Fernet, InvalidToken

from app.config import get_settings

_fernet = Fernet(get_settings().fernet_key.encode())


def encrypt(plaintext: str) -> str:
    """Encrypt a string. Returns a URL-safe base64 token string."""
    return _fernet.encrypt(plaintext.encode()).decode()


def decrypt(ciphertext: str) -> str:
    """
    Decrypt a Fernet token back to plaintext.
    Raises cryptography.fernet.InvalidToken if the key is wrong or data is corrupt.
    """
    try:
        return _fernet.decrypt(ciphertext.encode()).decode()
    except InvalidToken as exc:
        raise ValueError("Failed to decrypt token — key mismatch or corrupt data.") from exc