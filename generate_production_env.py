
import secrets
import string

def generate_secret(length=32):
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    return ''.join(secrets.choice(alphabet) for i in range(length))

def generate_low_complexity_secret(length=32):
    # For DB password, etc where special chars might sometimes cause connection string parsing issues if not careful, though robust systems handle it.
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for i in range(length))

env_content = f"""# ===========================================
# Global Natural Remedies Database
# PRODUCTION Environment Configuration
# Generated Automatically
# ===========================================

# Application
ENV=production
LOG_LEVEL=info

# Database (PostgreSQL)
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=remedies_db
POSTGRES_USER=remedies_user
POSTGRES_PASSWORD={generate_low_complexity_secret()}

# Async database URL for SQLAlchemy
DATABASE_URL=postgresql+asyncpg://remedies_user:${{POSTGRES_PASSWORD}}@postgres:5432/remedies_db

# Redis Cache
REDIS_URL=redis://redis:6379/0

# NCBI/PubMed API (User must supply this)
NCBI_API_KEY=

# JWT Authentication
JWT_SECRET_KEY={generate_secret(64)}
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS Origins
CORS_ORIGINS=https://globalremedies.org,https://ai.altlaboratories.com

# File Storage
UPLOAD_DIR=/app/uploads
EXPORT_DIR=/app/exports

# Backup Configuration
BACKUP_RETENTION_DAYS=30
BACKUP_DIR=/backups
GPG_PASSPHRASE={generate_secret(48)}

# Feature Flags
ENABLE_PUBMED_INGESTION=true
ENABLE_RESEARCH_API=true
ENABLE_ADMIN_DASHBOARD=true

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
RESEARCH_API_RATE_LIMIT_PER_HOUR=100
"""

with open(".env.production", "w") as f:
    f.write(env_content)

print(".env.production created successfully.")
