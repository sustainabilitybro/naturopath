#!/bin/bash
# Database Backup Script with GPG Encryption and Retention Policy
# Usage: ./backup.sh

set -e

# Configuration
BACKUP_DIR="/backups"
RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="remedies_db_backup_${TIMESTAMP}.sql.gz"
ENCRYPTED_FILENAME="${FILENAME}.gpg"
LOG_FILE="/var/log/backup.log"

# Note: GPG_PASSPHRASE should be set in environment

echo "[$(date)] Starting backup process..." >> $LOG_FILE

# Ensure backup directory exists
mkdir -p $BACKUP_DIR

# 1. Create Dump
if PGPASSWORD=$POSTGRES_PASSWORD pg_dump -h $POSTGRES_HOST -U $POSTGRES_USER $POSTGRES_DB | gzip > "$BACKUP_DIR/$FILENAME"; then
    echo "[$(date)] Database dump created successfully: $FILENAME" >> $LOG_FILE
else
    echo "[$(date)] ERROR: Database dump failed!" >> $LOG_FILE
    exit 1
fi

# 2. Encrypt Dump (if passphrase provided)
if [ -n "$GPG_PASSPHRASE" ]; then
    echo "[$(date)] Encrypting backup..." >> $LOG_FILE
    # Use symmetric encryption for simplicity (can use recipient key in real enterprise)
    echo "$GPG_PASSPHRASE" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 -o "$BACKUP_DIR/$ENCRYPTED_FILENAME" "$BACKUP_DIR/$FILENAME"
    
    if [ $? -eq 0 ]; then
         echo "[$(date)] Encryption successful. Removing unencrypted file." >> $LOG_FILE
         rm "$BACKUP_DIR/$FILENAME"
         FILENAME=$ENCRYPTED_FILENAME
    else
         echo "[$(date)] ERROR: Encryption failed!" >> $LOG_FILE
    fi
else
    echo "[$(date)] WARNING: No GPG_PASSPHRASE provided. Skipping encryption." >> $LOG_FILE
fi

# 3. Retention Policy (Delete old backups)
find $BACKUP_DIR -type f -name "remedies_db_backup_*" -mtime +$RETENTION_DAYS -delete
echo "[$(date)] Cleaned up backups older than $RETENTION_DAYS days." >> $LOG_FILE

# 4. Offsite Upload (Placeholder for S3/B2)
# if [ -n "$S3_BUCKET" ]; then
#    aws s3 cp "$BACKUP_DIR/$FILENAME" "s3://$S3_BUCKET/$FILENAME"
# fi

echo "[$(date)] Backup process completed." >> $LOG_FILE
