import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { courseAPI, facultyAPI } from "../../services/api"
import { toast } from "react-toastify"

const LessonViewer = () => {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [currentLesson, setCurrentLesson] = useState(null)
  const [allLessons, setAllLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    fetchCourseAndLesson()
  }, [courseId, lessonId])

  const fetchCourseAndLesson = async () => {
    try {
      const response = await courseAPI.getCourse(courseId)
      const courseData = response.data
      setCourse(courseData)

      // Flatten all lessons from all modules
      const lessons = []
      courseData.modules?.forEach(module => {
        module.lessons?.forEach(lesson => {
          lessons.push({ ...lesson, moduleTitle: module.title })
        })
      })
      setAllLessons(lessons)

      // Find current lesson
      const lesson = lessons.find(l => l.id.toString() === lessonId)
      if (lesson) {
        setCurrentLesson(lesson)
      } else {
        toast.error("Lesson not found")
        navigate(`/student/course/${courseId}`)
      }
    } catch (error) {
      console.error("Failed to fetch course:", error)
      toast.error("Failed to load lesson")
      navigate("/student/courses")
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLessonIndex = () => {
    return allLessons.findIndex(l => l.id.toString() === lessonId)
  }

  const navigateToLesson = (lesson) => {
    navigate(`/student/course/${courseId}/lesson/${lesson.id}`)
  }

  const markAsCompleted = async () => {
    try {
      // Call API to mark lesson as completed
      await courseAPI.markLessonCompleted(currentLesson.id)
      setCompleted(true)
      toast.success("Lesson completed!")
      
      // Auto-navigate to next lesson after completion
      const currentIndex = getCurrentLessonIndex()
      if (currentIndex < allLessons.length - 1) {
        setTimeout(() => {
          navigateToLesson(allLessons[currentIndex + 1])
        }, 1500)
      } else {
        toast.success("🎉 Course completed! Well done!")
      }
    } catch (error) {
      console.error('Failed to mark lesson as completed:', error)
      toast.error("Failed to mark lesson as completed")
    }
  }

  const nextLesson = () => {
    const currentIndex = getCurrentLessonIndex()
    if (currentIndex < allLessons.length - 1) {
      navigateToLesson(allLessons[currentIndex + 1])
    }
  }

  const previousLesson = () => {
    const currentIndex = getCurrentLessonIndex()
    if (currentIndex > 0) {
      navigateToLesson(allLessons[currentIndex - 1])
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

  if (!currentLesson) {
    return (
      <div className="text-center py-5">
        <h4>Lesson not found</h4>
        <button className="btn btn-primary" onClick={() => navigate(`/student/course/${courseId}`)}>
          Back to Course
        </button>
      </div>
    )
  }

  const currentIndex = getCurrentLessonIndex()

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Lesson Content */}
        <div className="col-md-8">
          <div className="mb-3">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <button className="btn btn-link p-0" onClick={() => navigate("/student/courses")}>
                    Courses
                  </button>
                </li>
                <li className="breadcrumb-item">
                  <button className="btn btn-link p-0" onClick={() => navigate(`/student/course/${courseId}`)}>
                    {course?.title}
                  </button>
                </li>
                <li className="breadcrumb-item active">{currentLesson.title}</li>
              </ol>
            </nav>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h4 className="mb-1">{currentLesson.title}</h4>
                  <small className="text-muted">{currentLesson.moduleTitle}</small>
                </div>
                <div>
                  <span className={`badge bg-${
                    currentLesson.lesson_type === 'video' ? 'primary' :
                    currentLesson.lesson_type === 'quiz' ? 'warning' :
                    currentLesson.lesson_type === 'assignment' ? 'info' : 'secondary'
                  }`}>
                    {currentLesson.lesson_type.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card-body">
              {/* Video Content */}
              {currentLesson.lesson_type === 'video' && (
                <div className="mb-4">
                  {currentLesson.video_url ? (
                    <div className="ratio ratio-16x9">
                      <iframe
                        src={currentLesson.video_url.includes('youtube.com') || currentLesson.video_url.includes('youtu.be') 
                          ? currentLesson.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
                          : currentLesson.video_url
                        }
                        title={currentLesson.title}
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      ></iframe>
                    </div>
                  ) : (
                    <div className="ratio ratio-16x9 bg-light d-flex align-items-center justify-content-center">
                      <div className="text-center">
                        <i className="fas fa-video fa-3x text-muted mb-3"></i>
                        <p className="text-muted">Video content will be available soon</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Text Content */}
              {currentLesson.lesson_type === 'text' && (
                <div className="mb-4">
                  <div className="bg-light p-4 rounded">
                    <i className="fas fa-file-text fa-2x text-primary mb-3"></i>
                    <h5>Reading Material</h5>
                    <div style={{ whiteSpace: 'pre-wrap' }}>
                      {currentLesson.content || 'Content will be available soon.'}
                    </div>
                  </div>
                </div>
              )}

              {/* PDF Content */}
              {currentLesson.lesson_type === 'pdf' && (
                <div className="mb-4">
                  <div className="bg-light p-4 rounded">
                    <i className="fas fa-file-pdf fa-2x text-danger mb-3"></i>
                    <h5>PDF Document</h5>
                    <p>{currentLesson.content || 'PDF document for this lesson.'}</p>
                    {currentLesson.pdf_url ? (
                      <div>
                        <iframe
                          src={currentLesson.pdf_url}
                          width="100%"
                          height="600px"
                          title={currentLesson.title}
                        ></iframe>
                        <div className="mt-2">
                          <a 
                            href={currentLesson.pdf_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn btn-outline-primary me-2"
                          >
                            <i className="fas fa-external-link-alt me-1"></i>
                            Open in New Tab
                          </a>
                          <a 
                            href={currentLesson.pdf_url} 
                            download
                            className="btn btn-outline-secondary"
                          >
                            <i className="fas fa-download me-1"></i>
                            Download PDF
                          </a>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted">PDF will be available soon.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Quiz Content */}
              {currentLesson.lesson_type === 'quiz' && (
                <div className="mb-4">
                  <div className="bg-warning bg-opacity-10 p-4 rounded">
                    <i className="fas fa-question-circle fa-2x text-warning mb-3"></i>
                    <h5>Quiz: {currentLesson.title}</h5>
                    <p>{currentLesson.content || 'Test your understanding with this quiz.'}</p>
                    <button 
                      className="btn btn-warning"
                      onClick={() => {
                        // Auto-start quiz for this lesson
                        window.open('/student/quizzes', '_blank')
                        // Mark lesson as completed when quiz is started
                        markAsCompleted()
                      }}
                    >
                      <i className="fas fa-play me-2"></i>
                      Start Quiz
                    </button>
                  </div>
                </div>
              )}

              {/* Assignment Content */}
              {currentLesson.lesson_type === 'assignment' && (
                <div className="mb-4">
                  <div className="bg-info bg-opacity-10 p-4 rounded">
                    <i className="fas fa-tasks fa-2x text-info mb-3"></i>
                    <h5>Assignment</h5>
                    <p>{currentLesson.content || 'Assignment details will be provided by the instructor.'}</p>
                    <button className="btn btn-info">
                      <i className="fas fa-download me-2"></i>
                      Download Assignment
                    </button>
                  </div>
                </div>
              )}

              {/* Lesson Description */}
              {currentLesson.content && currentLesson.lesson_type !== 'assignment' && (
                <div className="mb-4">
                  <h6>Lesson Description</h6>
                  <p>{currentLesson.content}</p>
                </div>
              )}

              {/* Lesson Actions */}
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted">
                    <i className="fas fa-clock me-1"></i>
                    Duration: {currentLesson.duration_minutes} minutes
                  </small>
                </div>
                <div>
                  {currentLesson.lesson_type !== 'quiz' && (
                    <>
                      {!completed && (
                        <button className="btn btn-success" onClick={markAsCompleted}>
                          <i className="fas fa-check me-2"></i>
                          Mark as Completed
                        </button>
                      )}
                      {completed && (
                        <span className="badge bg-success fs-6">
                          <i className="fas fa-check me-1"></i>
                          Completed
                        </span>
                      )}
                    </>
                  )}
                  {currentLesson.lesson_type === 'quiz' && completed && (
                    <span className="badge bg-warning fs-6">
                      <i className="fas fa-check me-1"></i>
                      Quiz Completed
                    </span>
                  )}
                  <button 
                    className="btn btn-outline-success btn-sm ms-2"
                    onClick={() => {
                      if (window.confirm('Mark all lessons in this course as complete?')) {
                        allLessons.forEach(lesson => {
                          courseAPI.markLessonCompleted(lesson.id).catch(console.error)
                        })
                        toast.success('🎉 All lessons marked as complete!')
                        navigate(`/student/course/${courseId}`)
                      }
                    }}
                    title="Mark all lessons as complete"
                  >
                    <i className="fas fa-check-double me-1"></i>
                    Complete All
                  </button>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <small className="text-muted">Course Progress</small>
                  <small className="text-muted">
                    {currentIndex + 1} of {allLessons.length} lessons
                  </small>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${((currentIndex + 1) / allLessons.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="d-flex justify-content-between mt-4">
            <button 
              className="btn btn-outline-secondary"
              onClick={previousLesson}
              disabled={currentIndex === 0}
            >
              <i className="fas fa-chevron-left me-2"></i>
              Previous Lesson
            </button>
            
            <button 
              className="btn btn-primary"
              onClick={nextLesson}
              disabled={currentIndex === allLessons.length - 1}
            >
              Next Lesson
              <i className="fas fa-chevron-right ms-2"></i>
            </button>
          </div>
        </div>

        {/* Course Sidebar */}
        <div className="col-md-4">
          <div className="card sticky-top">
            <div className="card-header">
              <h6 className="mb-0">Course Content</h6>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {course?.modules?.map((module, moduleIndex) => (
                  <div key={module.id}>
                    <div className="list-group-item bg-light">
                      <strong>Module {moduleIndex + 1}: {module.title}</strong>
                    </div>
                    {module.lessons?.map((lesson, lessonIndex) => (
                      <button
                        key={lesson.id}
                        className={`list-group-item list-group-item-action ${
                          lesson.id.toString() === lessonId ? 'active' : ''
                        }`}
                        onClick={() => navigateToLesson(lesson)}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center">
                            <i className={`fas fa-${
                              lesson.lesson_type === 'video' ? 'play-circle' :
                              lesson.lesson_type === 'quiz' ? 'question-circle' :
                              lesson.lesson_type === 'assignment' ? 'tasks' : 'file-text'
                            } me-2`}></i>
                            <span>{lessonIndex + 1}. {lesson.title}</span>
                          </div>
                          <small className="text-muted">{lesson.duration_minutes}m</small>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LessonViewer