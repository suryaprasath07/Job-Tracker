# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — dependency layer (cached unless requirements.txt changes)
# ─────────────────────────────────────────────────────────────────────────────
FROM python:3.13-slim AS deps

WORKDIR /app

# System packages needed by Playwright + asyncpg build
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    unzip \
    build-essential \
    wget \
    gnupg \
    ca-certificates \
    # Playwright / Chromium runtime deps
    libnss3 \
    libatk-bridge2.0-0 \
    libgtk-3-0 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    # asyncpg needs libssl at runtime
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright + download only Chromium (not Firefox / WebKit — saves ~400 MB)
RUN pip install --no-cache-dir playwright \
    && playwright install --with-deps chromium


# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — runtime image
# ─────────────────────────────────────────────────────────────────────────────
FROM python:3.13-slim AS runtime

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy system libs installed in deps stage (Playwright needs them)
COPY --from=deps /usr/lib        /usr/lib
COPY --from=deps /usr/local/lib  /usr/local/lib
COPY --from=deps /usr/local/bin  /usr/local/bin

# Copy Playwright browser binaries
COPY --from=deps /root/.cache/ms-playwright /root/.cache/ms-playwright

# Copy installed Python packages
COPY --from=deps /usr/local/lib/python3.13/site-packages \
                 /usr/local/lib/python3.13/site-packages

# Copy application source
COPY . .

EXPOSE 8000

# `app.main:app` because main.py lives at app/main.py inside the repo
CMD ["uvicorn", "app.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--log-level", "info", \
     "--no-access-log"]