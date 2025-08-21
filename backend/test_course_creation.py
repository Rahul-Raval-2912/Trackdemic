#!/usr/bin/env python
import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'trackdemic.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from apps.courses.models import Category
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

def test_course_creation():
    client = Client()
    
    # Get faculty user and create token
    faculty_user = User.objects.filter(user_type='faculty').first()
    if not faculty_user:
        print("No faculty user found!")
        return
    
    refresh = RefreshToken.for_user(faculty_user)
    access_token = str(refresh.access_token)
    
    # Test GET request first
    print("=== Testing GET /api/courses/faculty/ ===")
    response = client.get(
        '/api/courses/faculty/',
        HTTP_AUTHORIZATION=f'Bearer {access_token}'
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Courses found: {len(data)}")
    else:
        print(f"Error: {response.content}")
    
    # Test POST request
    print("\n=== Testing POST /api/courses/faculty/ ===")
    category = Category.objects.first()
    if not category:
        print("No category found!")
        return
    
    course_data = {
        'title': 'Test Course API',
        'description': 'Test course created via API',
        'category': category.id,
        'difficulty': 'beginner',
        'duration_hours': 15,
        'price': 39.99,
        'is_active': True
    }
    
    response = client.post(
        '/api/courses/faculty/',
        data=json.dumps(course_data),
        content_type='application/json',
        HTTP_AUTHORIZATION=f'Bearer {access_token}'
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 201:
        print("Course created successfully!")
        print(f"Response: {response.json()}")
    else:
        print(f"Error: {response.content}")

if __name__ == '__main__':
    test_course_creation()