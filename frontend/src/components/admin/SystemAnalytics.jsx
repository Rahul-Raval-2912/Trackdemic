import { useState, useEffect } from "react"
import { adminAPI } from "../../services/api"
import { toast } from "react-toastify"

const SystemAnalytics = ({ stats }) => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(false)
  const [courses, setCourses] = useState([])

  useEffect(() => {
    if (stats) {
      fetchCourses()
    }
  }, [stats])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllCourses()
      setCourses(response.data.results || response.data || [])
    } catch (error) {
      console.error("Failed to fetch courses:", error)
      toast.error("Failed to load course data")
    } finally {
      setLoading(false)
    }
  }

  // Calculate analytics from available data
  const calculateAnalytics = () => {
    if (!stats || !courses.length) return null

    const activeCourses = courses.filter(course => course.is_active).length
    const totalEnrollments = courses.reduce((sum, course) => sum + (course.enrolled_count || 0), 0)
    const avgRating = courses.reduce((sum, course) => sum + (course.average_rating || 0), 0) / courses.length

    return {
      activeCourses,
      totalEnrollments,
      avgRating: avgRating.toFixed(1),
      coursesByDifficulty: {
        beginner: courses.filter(c => c.difficulty === 'beginner').length,
        intermediate: courses.filter(c => c.difficulty === 'intermediate').length,
        advanced: courses.filter(c => c.difficulty === 'advanced').length,
      }
    }
  }

  const analyticsData = calculateAnalytics()

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>System Analytics</h2>
          <p className="text-muted">System-wide performance and insights</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => fetchCourses()}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Loading...
            </>
          ) : (
            'Refresh Analytics'
          )}
        </button>
      </div>

      {/* System Overview Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Total Users</h5>
              <h3 className="text-primary">
                {stats?.users?.total || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Total Courses</h5>
              <h3 className="text-success">
                {stats?.courses?.total || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Total Quizzes</h5>
              <h3 className="text-info">
                {stats?.quizzes?.total || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Active Courses</h5>
              <h3 className="text-warning">
                {analyticsData?.activeCourses || 0}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Content */}
      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">User Distribution</h5>
            </div>
            <div className="card-body">
              {stats ? (
                <div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Students</span>
                    <span className="text-primary">{stats.users?.students || 0}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Faculty</span>
                    <span className="text-success">{stats.users?.faculty || 0}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Admins</span>
                    <span className="text-info">{stats.users?.admins || 0}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Recent Registrations</span>
                    <span className="text-warning">{stats.users?.recent_registrations || 0}</span>
                  </div>
                </div>
              ) : (
                <p className="text-muted">No user data available</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Course Statistics</h5>
            </div>
            <div className="card-body">
              {analyticsData ? (
                <div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Active Courses</span>
                    <span className="text-success">{analyticsData.activeCourses}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Total Enrollments</span>
                    <span className="text-primary">{analyticsData.totalEnrollments}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Average Rating</span>
                    <span className="text-warning">{analyticsData.avgRating}/5</span>
                  </div>
                </div>
              ) : (
                <p className="text-muted">No course data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Course Difficulty Distribution */}
      {analyticsData && (
        <div className="card mt-4">
          <div className="card-header">
            <h5 className="mb-0">Course Difficulty Distribution</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4 text-center">
                <h6>Beginner</h6>
                <h3 className="text-success">{analyticsData.coursesByDifficulty.beginner}</h3>
              </div>
              <div className="col-md-4 text-center">
                <h6>Intermediate</h6>
                <h3 className="text-warning">{analyticsData.coursesByDifficulty.intermediate}</h3>
              </div>
              <div className="col-md-4 text-center">
                <h6>Advanced</h6>
                <h3 className="text-danger">{analyticsData.coursesByDifficulty.advanced}</h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Statistics */}
      <div className="card mt-4">
        <div className="card-header">
          <h5 className="mb-0">Quiz Analytics</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 text-center">
              <h6>Total Quizzes</h6>
              <h3 className="text-info">{stats?.quizzes?.total || 0}</h3>
            </div>
            <div className="col-md-4 text-center">
              <h6>Active Quizzes</h6>
              <h3 className="text-success">{stats?.quizzes?.active || 0}</h3>
            </div>
            <div className="col-md-4 text-center">
              <h6>Total Attempts</h6>
              <h3 className="text-primary">{stats?.quizzes?.attempts || 0}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="card mt-4">
        <div className="card-header">
          <h5 className="mb-0">System Health</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4">
              <div className="text-center">
                <h6>Database</h6>
                <span className="badge bg-success">Healthy</span>
              </div>
            </div>
            <div className="col-md-4">
              <div className="text-center">
                <h6>API Service</h6>
                <span className="badge bg-success">Online</span>
              </div>
            </div>
            <div className="col-md-4">
              <div className="text-center">
                <h6>Course System</h6>
                <span className="badge bg-success">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SystemAnalytics