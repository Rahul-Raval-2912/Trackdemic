#!/usr/bin/env python
import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'trackdemic.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

def create_test_tokens():
    print("=== Creating Test JWT Tokens ===")
    
    # Get faculty user
    faculty_user = User.objects.filter(user_type='faculty').first()
    if not faculty_user:
        print("No faculty user found!")
        return
    
    print(f"Faculty user: {faculty_user.username}")
    print(f"User type: {faculty_user.user_type}")
    print(f"Is active: {faculty_user.is_active}")
    
    # Create JWT tokens
    refresh = RefreshToken.for_user(faculty_user)
    access_token = refresh.access_token
    
    print(f"\nAccess Token: {access_token}")
    print(f"Refresh Token: {refresh}")
    
    print("\n=== Test these tokens in your frontend ===")
    print("Add this to your request headers:")
    print(f"Authorization: Bearer {access_token}")
    
    return str(access_token), str(refresh)

if __name__ == '__main__':
    create_test_tokens()