import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { courseAPI } from "../../services/api"
import { toast } from "react-toastify"
import PaymentModal from "../payment/PaymentModal"

const CourseDetail = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedModule, setExpandedModule] = useState(null)
  const [reviews, setReviews] = useState([])
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  const fetchCourse = async () => {
    try {
      const response = await courseAPI.getCourse(courseId)
      setCourse(response.data)
      // Simulate reviews data
      setReviews([
        { id: 1, student: 'John Doe', rating: 5, comment: 'Excellent course! Very informative.', created_at: '2024-01-15' },
        { id: 2, student: 'Jane Smith', rating: 4, comment: 'Good content, well structured.', created_at: '2024-01-10' }
      ])
    } catch (error) {
      console.error("Failed to fetch course:", error)
      toast.error("Failed to load course")
      navigate("/student/courses")
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    if (course.price > 0) {
      setShowPaymentModal(true)
    } else {
      try {
        await courseAPI.enrollCourse(courseId)
        toast.success("Successfully enrolled in course!")
        fetchCourse()
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to enroll in course")
      }
    }
  }

  const handlePaymentSuccess = async () => {
    try {
      await courseAPI.enrollCourse(courseId)
      fetchCourse()
    } catch (error) {
      toast.error("Enrollment failed after payment")
    }
  }

  const toggleModule = (moduleId) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    try {
      // Simulate review submission
      const newReview = {
        id: Date.now(),
        student: 'You',
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        created_at: new Date().toISOString().split('T')[0]
      }
      setReviews([newReview, ...reviews])
      setReviewForm({ rating: 5, comment: '' })
      setShowReviewForm(false)
      toast.success('Review submitted successfully!')
    } catch (error) {
      toast.error('Failed to submit review')
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "400px" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-5">
        <h4>Course not found</h4>
        <button className="btn btn-primary" onClick={() => navigate("/student/courses")}>
          Back to Courses
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Course Header */}
      <div className="row mb-4">
        <div className="col-md-8">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <button className="btn btn-link p-0" onClick={() => navigate("/student/courses")}>
                  Courses
                </button>
              </li>
              <li className="breadcrumb-item active">{course.title}</li>
            </ol>
          </nav>
          
          <h1>{course.title}</h1>
          <p className="lead">{course.description}</p>
          
          <div className="d-flex flex-wrap gap-2 mb-3">
            <span className="badge bg-secondary">{course.category?.name}</span>
            <span className={`badge bg-${course.difficulty === "beginner" ? "success" : course.difficulty === "intermediate" ? "warning" : "danger"}`}>
              {course.difficulty}
            </span>
            <span className="badge bg-info">{course.duration_hours} hours</span>
            <span className="badge bg-primary">{course.enrolled_count} students</span>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card">
            <div className="card-body text-center">
              <img
                src={course.thumbnail || "/placeholder.svg?height=200&width=300"}
                className="img-fluid rounded mb-3"
                alt={course.title}
                style={{ maxHeight: "200px" }}
              />
              
              <h4 className="text-primary mb-3">
                {course.price > 0 ? `₹${(course.price * 83).toFixed(0)}` : "Free"}
              </h4>
              
              {course.is_enrolled ? (
                <div>
                  <button 
                    className="btn btn-success w-100 mb-2"
                    onClick={() => {
                      // Find first lesson to continue
                      const firstModule = course.modules?.[0]
                      const firstLesson = firstModule?.lessons?.[0]
                      if (firstLesson) {
                        navigate(`/student/course/${courseId}/lesson/${firstLesson.id}`)
                      } else {
                        toast.info('No lessons available yet')
                      }
                    }}
                  >
                    <i className="fas fa-play me-2"></i>
                    Continue Learning
                  </button>
                  {course.enrollment_progress && (
                    <div>
                      <small className="text-muted">Progress: {Math.round(course.enrollment_progress.progress_percentage)}%</small>
                      <div className="progress mt-1">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${course.enrollment_progress.progress_percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button className="btn btn-primary w-100" onClick={handleEnroll}>
                  <i className="fas fa-plus me-2"></i>
                  Enroll Now
                </button>
              )}
              
              <div className="mt-3 text-start">
                <small className="text-muted">
                  <i className="fas fa-user me-1"></i>
                  Instructor: {course.instructor?.first_name} {course.instructor?.last_name}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'curriculum' ? 'active' : ''}`}
            onClick={() => setActiveTab('curriculum')}
          >
            Curriculum ({course.modules?.length || 0} modules)
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </li>
      </ul>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="row">
          <div className="col-md-8">
            <div className="card">
              <div className="card-header">
                <h5>Course Description</h5>
              </div>
              <div className="card-body">
                <p>{course.description}</p>
                
                <h6>What you'll learn:</h6>
                <ul>
                  <li>Master the fundamentals of {course.category?.name}</li>
                  <li>Apply practical skills through hands-on exercises</li>
                  <li>Build real-world projects</li>
                  <li>Prepare for advanced topics</li>
                </ul>
                
                <h6>Prerequisites:</h6>
                <p>Basic understanding of the subject area is recommended but not required.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card">
              <div className="card-header">
                <h5>Course Stats</h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span>Duration:</span>
                  <span>{course.duration_hours} hours</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Students:</span>
                  <span>{course.enrolled_count}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Rating:</span>
                  <span>{course.average_rating}/5 ⭐</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Level:</span>
                  <span className="text-capitalize">{course.difficulty}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'curriculum' && (
        <div className="card">
          <div className="card-header">
            <h5>Course Curriculum</h5>
          </div>
          <div className="card-body">
            {course.modules && course.modules.length > 0 ? (
              course.modules.map((module, moduleIndex) => (
                <div key={module.id} className="border rounded mb-3">
                  <div 
                    className="p-3 bg-light cursor-pointer"
                    onClick={() => toggleModule(module.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-1">
                          Module {moduleIndex + 1}: {module.title}
                        </h6>
                        <small className="text-muted">
                          {module.lessons?.length || 0} lessons
                        </small>
                      </div>
                      <i className={`fas fa-chevron-${expandedModule === module.id ? 'up' : 'down'}`}></i>
                    </div>
                  </div>
                  
                  {expandedModule === module.id && (
                    <div className="p-3">
                      {module.description && (
                        <p className="text-muted mb-3">{module.description}</p>
                      )}
                      
                      {module.lessons && module.lessons.length > 0 ? (
                        <div className="list-group list-group-flush">
                          {module.lessons.map((lesson, lessonIndex) => (
                            <div key={lesson.id} className="list-group-item d-flex justify-content-between align-items-center">
                              <div>
                                <div className="d-flex align-items-center">
                                  <i className={`fas fa-${
                                    lesson.lesson_type === 'video' ? 'play-circle' :
                                    lesson.lesson_type === 'quiz' ? 'question-circle' :
                                    lesson.lesson_type === 'assignment' ? 'tasks' : 'file-text'
                                  } me-2 text-primary`}></i>
                                  <span>{lessonIndex + 1}. {lesson.title}</span>
                                  {lesson.is_free && <span className="badge bg-success ms-2">Free</span>}
                                </div>
                                {lesson.content && (
                                  <small className="text-muted d-block mt-1">{lesson.content.substring(0, 100)}...</small>
                                )}
                              </div>
                              <div className="text-end">
                                <small className="text-muted">
                                  {lesson.duration_minutes} min
                                </small>
                                {course.is_enrolled ? (
                                  <Link 
                                    to={`/student/course/${course.id}/lesson/${lesson.id}`} 
                                    className="btn btn-sm btn-outline-primary ms-2"
                                  >
                                    <i className="fas fa-play"></i>
                                  </Link>
                                ) : (
                                  lesson.is_free && (
                                    <Link 
                                      to={`/student/course/${course.id}/lesson/${lesson.id}`} 
                                      className="btn btn-sm btn-outline-primary ms-2"
                                    >
                                      <i className="fas fa-eye"></i>
                                    </Link>
                                  )
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted">No lessons available in this module.</p>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <i className="fas fa-book-open fa-3x text-muted mb-3"></i>
                <h5>Course Content Coming Soon</h5>
                <p className="text-muted">The instructor is preparing the course materials.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5>Student Reviews ({reviews.length})</h5>
            {course.is_enrolled && !showReviewForm && (
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowReviewForm(true)}
              >
                <i className="fas fa-plus me-1"></i>
                Write Review
              </button>
            )}
          </div>
          <div className="card-body">
            {/* Review Form */}
            {showReviewForm && (
              <div className="card mb-4">
                <div className="card-header">
                  <h6>Write a Review</h6>
                </div>
                <div className="card-body">
                  <form onSubmit={handleReviewSubmit}>
                    <div className="mb-3">
                      <label className="form-label">Rating</label>
                      <div className="d-flex gap-1">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            className={`btn btn-sm ${star <= reviewForm.rating ? 'btn-warning' : 'btn-outline-warning'}`}
                            onClick={() => setReviewForm({...reviewForm, rating: star})}
                          >
                            <i className="fas fa-star"></i>
                          </button>
                        ))}
                        <span className="ms-2">{reviewForm.rating}/5</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Comment</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                        placeholder="Share your experience with this course..."
                        required
                      />
                    </div>
                    <div className="d-flex gap-2">
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Review
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowReviewForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Reviews List */}
            {reviews.length > 0 ? (
              <div>
                {reviews.map(review => (
                  <div key={review.id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <strong>{review.student}</strong>
                        <div className="text-warning">
                          {[...Array(5)].map((_, i) => (
                            <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-muted'}`}></i>
                          ))}
                        </div>
                      </div>
                      <small className="text-muted">{new Date(review.created_at).toLocaleDateString()}</small>
                    </div>
                    <p className="mb-0">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <i className="fas fa-star fa-3x text-muted mb-3"></i>
                <h5>No Reviews Yet</h5>
                <p className="text-muted">Be the first to review this course!</p>
              </div>
            )}
          </div>
        </div>
      )}

      <PaymentModal 
        show={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        course={course}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  )
}

export default CourseDetail