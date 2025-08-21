"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { facultyAPI } from "../../services/api"
import { toast } from "react-toastify"

const StudentPerformance = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  
  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (studentId) {
      fetchStudentPerformance()
    }
  }, [studentId])

  const fetchStudentPerformance = async () => {
    try {
      setLoading(true)
      const response = await facultyAPI.getStudentOverallPerformance(studentId)
      setPerformance(response.data)
    } catch (error) {
      console.error("Failed to fetch student performance:", error)
      toast.error("Failed to load student performance data")
    } finally {
      setLoading(false)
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

  if (!performance) {
    return (
      <div className="alert alert-warning">
        <h4>No Performance Data Available</h4>
        <p>This student doesn't have any performance data for this course yet.</p>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Student Performance</h2>
          <p className="text-muted">
            {performance.student?.first_name} {performance.student?.last_name} (@{performance.student?.username})
          </p>
        </div>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Average Score</h5>
              <h3 className="text-primary">
                {performance.statistics?.average_score || 0}%
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Quiz Attempts</h5>
              <h3 className="text-success">
                {performance.statistics?.total_quiz_attempts || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Courses Enrolled</h5>
              <h3 className="text-info">
                {performance.statistics?.courses_enrolled || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Overall Progress</h5>
              <h3 className="text-warning">
                {performance.statistics?.overall_progress || 0}%
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Quiz Attempts</h5>
            </div>
            <div className="card-body">
              {performance.recent_attempts && performance.recent_attempts.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Quiz</th>
                        <th>Course</th>
                        <th>Score</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performance.recent_attempts.map((attempt, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{attempt.quiz_title}</strong>
                          </td>
                          <td>
                            <small className="text-muted">{attempt.course_title}</small>
                          </td>
                          <td>
                            <span className={`badge bg-${attempt.percentage >= 70 ? 'success' : 'warning'}`}>
                              {attempt.percentage?.toFixed(1) || 0}%
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${attempt.is_passed ? 'success' : 'danger'}`}>
                              {attempt.is_passed ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No quiz attempts found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Course Enrollments</h5>
            </div>
            <div className="card-body">
              {performance.courses && performance.courses.length > 0 ? (
                <div className="list-group list-group-flush">
                  {performance.courses.map((course, index) => (
                    <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-1">{course.course_title}</h6>
                        <small className="text-muted">
                          Enrolled: {new Date(course.enrolled_at).toLocaleDateString()}
                        </small>
                      </div>
                      <div className="text-end">
                        <div className="progress" style={{ width: '100px', height: '8px' }}>
                          <div 
                            className="progress-bar" 
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                        <small className="text-muted">{course.progress}%</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No course enrollments found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentPerformance
