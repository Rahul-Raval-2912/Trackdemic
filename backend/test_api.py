#!/usr/bin/env python
import os
import django
import sys

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'trackdemic.settings')
django.setup()

from django.test import RequestFactory
from django.contrib.auth import get_user_model
from apps.courses.views import FacultyCourseListView, CourseListView
from apps.courses.models import Course

User = get_user_model()

def test_course_endpoints():
    factory = RequestFactory()
    
    print("=== Testing Course Endpoints ===")
    
    # Test public course list
    print("\n1. Testing public course list...")
    request = factory.get('/api/courses/')
    view = CourseListView.as_view()
    try:
        response = view(request)
        print(f"Status: {response.status_code}")
        if hasattr(response, 'data'):
            print(f"Courses found: {len(response.data)}")
        else:
            print("Response data not available")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test faculty course list (without authentication)
    print("\n2. Testing faculty course list (no auth)...")
    request = factory.get('/api/courses/faculty/')
    view = FacultyCourseListView.as_view()
    try:
        response = view(request)
        print(f"Status: {response.status_code}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test faculty course list (with authentication)
    print("\n3. Testing faculty course list (with auth)...")
    faculty_user = User.objects.filter(user_type='faculty').first()
    if faculty_user:
        request = factory.get('/api/courses/faculty/')
        request.user = faculty_user
        view = FacultyCourseListView.as_view()
        try:
            response = view(request)
            print(f"Status: {response.status_code}")
            if hasattr(response, 'data'):
                print(f"Faculty courses found: {len(response.data)}")
            else:
                print("Response data not available")
        except Exception as e:
            print(f"Error: {e}")
    else:
        print("No faculty user found")
    
    # Test course creation
    print("\n4. Testing course creation...")
    if faculty_user:
        from apps.courses.models import Category
        category = Category.objects.first()
        if category:
            course_data = {
                'title': 'Test Course',
                'description': 'Test Description',
                'category': category.id,
                'difficulty': 'beginner',
                'duration_hours': 10,
                'price': 29.99
            }
            request = factory.post('/api/courses/faculty/', course_data)
            request.user = faculty_user
            view = FacultyCourseListView.as_view()
            try:
                response = view(request)
                print(f"Status: {response.status_code}")
                if hasattr(response, 'data'):
                    print(f"Created course: {response.data}")
                else:
                    print("Response data not available")
            except Exception as e:
                print(f"Error: {e}")
        else:
            print("No category found for testing")

if __name__ == '__main__':
    test_course_endpoints()