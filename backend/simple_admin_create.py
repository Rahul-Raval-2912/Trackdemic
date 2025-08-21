import sqlite3
from datetime import datetime
import hashlib
import secrets

# Connect to the database
conn = sqlite3.connect('db.sqlite3')
cursor = conn.cursor()

# Simple password hashing
def hash_password(password):
    salt = secrets.token_hex(12)
    iterations = 100000
    hash_obj = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations)
    return f'pbkdf2_sha256${iterations}${salt}${hash_obj.hex()}'

# Admin credentials
username = 'admin'
password = 'admin123'  # Changed to a different password
email = 'admin@example.com'
hashed_password = hash_password(password)
now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

try:
    # Check if user exists and delete
    cursor.execute("DELETE FROM users_user WHERE username = ?", (username,))
    
    # Insert new admin user
    cursor.execute("""
        INSERT INTO users_user 
        (username, email, password, first_name, last_name, is_superuser, is_staff, is_active, 
         date_joined, user_type, phone_number, profile_picture, date_of_birth, bio, created_at, updated_at)
        VALUES (?, ?, ?, '', '', 1, 1, 1, ?, 'admin', '', '', NULL, '', ?, ?)
    """, (username, email, hashed_password, now, now, now))
    
    conn.commit()
    print("SUCCESS: Admin user created!")
    print(f"Username: {username}")
    print(f"Password: {password}")
    
except sqlite3.Error as e:
    print(f"Database error: {e}")
    
    # Try to check table structure
    try:
        cursor.execute("PRAGMA table_info(users_user)")
        columns = cursor.fetchall()
        print("Table structure:", columns)
    except:
        print("Could not read table structure")

finally:
    conn.close()
