import { useState, useEffect } from "react"
import { quizAPI, courseAPI } from "../../services/api"
import { toast } from "react-toastify"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const PerformanceDashboard = () => {
  const [quizAttempts, setQuizAttempts] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [attemptsResponse, enrollmentsResponse] = await Promise.all([
        quizAPI.getMyAttempts(),
        courseAPI.getMyEnrollments()
      ])
      
      setQuizAttempts(attemptsResponse.data.results || attemptsResponse.data || [])
      setEnrollments(enrollmentsResponse.data.results || enrollmentsResponse.data || [])
    } catch (error) {
      console.error("Failed to fetch performance data:", error)
      toast.error("Failed to load performance data")
    } finally {
      setLoading(false)
    }
  }

  // Calculate performance metrics
  const calculateMetrics = () => {
    const totalAttempts = quizAttempts.length
    const completedAttempts = quizAttempts.filter(attempt => attempt.completed_at).length
    const averageScore = completedAttempts > 0 
      ? quizAttempts.reduce((sum, attempt) => sum + (attempt.percentage || 0), 0) / completedAttempts
      : 0
    
    const totalCourses = enrollments.length
    const averageProgress = totalCourses > 0
      ? enrollments.reduce((sum, enrollment) => sum + (enrollment.progress_percentage || 0), 0) / totalCourses
      : 0

    return {
      totalAttempts,
      completedAttempts,
      averageScore: Math.round(averageScore),
      totalCourses,
      averageProgress: Math.round(averageProgress)
    }
  }

  // Quiz performance chart data
  const getQuizPerformanceData = () => {
    const recentAttempts = quizAttempts
      .filter(attempt => attempt.completed_at)
      .sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at))
      .slice(-10)

    return {
      labels: recentAttempts.map((attempt, index) => `Quiz ${index + 1}`),
      datasets: [
        {
          label: 'Quiz Scores (%)',
          data: recentAttempts.map(attempt => attempt.percentage || 0),
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
        },
      ],
    }
  }

  // Course progress chart data
  const getCourseProgressData = () => {
    return {
      labels: enrollments.map(enrollment => enrollment.course?.title || 'Unknown Course'),
      datasets: [
        {
          label: 'Progress (%)',
          data: enrollments.map(enrollment => enrollment.progress_percentage || 0),
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 205, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)',
            'rgba(255, 159, 64, 0.6)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 205, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    }
  }

  // Performance distribution data
  const getPerformanceDistribution = () => {
    const excellent = quizAttempts.filter(a => (a.percentage || 0) >= 90).length
    const good = quizAttempts.filter(a => (a.percentage || 0) >= 70 && (a.percentage || 0) < 90).length
    const average = quizAttempts.filter(a => (a.percentage || 0) >= 50 && (a.percentage || 0) < 70).length
    const needsImprovement = quizAttempts.filter(a => (a.percentage || 0) < 50).length

    return {
      labels: ['Excellent (90-100%)', 'Good (70-89%)', 'Average (50-69%)', 'Needs Improvement (<50%)'],
      datasets: [
        {
          data: [excellent, good, average, needsImprovement],
          backgroundColor: [
            'rgba(75, 192, 192, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 205, 86, 0.6)',
            'rgba(255, 99, 132, 0.6)',
          ],
          borderColor: [
            'rgba(75, 192, 192, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 205, 86, 1)',
            'rgba(255, 99, 132, 1)',
          ],
          borderWidth: 1,
        },
      ],
    }
  }

  const chartOptions = {
    responsive: false,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'none'
    },
    hover: {
      mode: null
    },
    plugins: {
      legend: {
        position: 'top'
      },
      tooltip: {
        enabled: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    }
  }

  const metrics = calculateMetrics()

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "400px" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Performance Dashboard</h2>
          <p className="text-muted">Your learning analytics and progress</p>
        </div>
        <button className="btn btn-primary" onClick={fetchData}>
          <i className="fas fa-sync-alt me-2"></i>
          Refresh Data
        </button>
      </div>

      {/* Performance Metrics Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Quiz Attempts</h5>
              <h3 className="text-primary">{metrics.totalAttempts}</h3>
              <small className="text-muted">{metrics.completedAttempts} completed</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Average Score</h5>
              <h3 className="text-success">{metrics.averageScore}%</h3>
              <small className="text-muted">Quiz performance</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Enrolled Courses</h5>
              <h3 className="text-info">{metrics.totalCourses}</h3>
              <small className="text-muted">Active enrollments</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-muted">Average Progress</h5>
              <h3 className="text-warning">{metrics.averageProgress}%</h3>
              <small className="text-muted">Course completion</small>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Quiz Performance</h5>
            </div>
            <div className="card-body" style={{ height: '400px' }}>
              {quizAttempts.length > 0 ? (
                <div style={{ height: '350px', width: '100%' }}>
                  <Bar data={getQuizPerformanceData()} options={chartOptions} height={350} />
                </div>
              ) : (
                <p className="text-muted text-center">No quiz attempts yet</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Performance Distribution</h5>
            </div>
            <div className="card-body" style={{ height: '400px' }}>
              {quizAttempts.length > 0 ? (
                <div style={{ height: '350px', width: '100%' }}>
                  <Doughnut 
                    data={getPerformanceDistribution()} 
                    options={{
                      responsive: false,
                      maintainAspectRatio: false,
                      interaction: { mode: 'none' },
                      hover: { mode: null },
                      plugins: {
                        legend: { position: 'bottom' },
                        tooltip: { enabled: false }
                      }
                    }}
                    height={350}
                  />
                </div>
              ) : (
                <p className="text-muted text-center">No quiz data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Course Progress Chart */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Course Progress Overview</h5>
            </div>
            <div className="card-body" style={{ height: '400px' }}>
              {enrollments.length > 0 ? (
                <div style={{ height: '350px', width: '100%' }}>
                  <Bar data={getCourseProgressData()} options={chartOptions} height={350} />
                </div>
              ) : (
                <p className="text-muted text-center">No course enrollments yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card mt-4">
        <div className="card-header">
          <h5 className="mb-0">Recent Quiz Attempts</h5>
        </div>
        <div className="card-body">
          {quizAttempts.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Quiz</th>
                    <th>Course</th>
                    <th>Score</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {quizAttempts.slice(0, 10).map((attempt) => (
                    <tr key={attempt.id}>
                      <td>{attempt.quiz?.title || 'Unknown Quiz'}</td>
                      <td>{attempt.quiz?.course?.title || 'Unknown Course'}</td>
                      <td>
                        <span className={`badge bg-${
                          (attempt.percentage || 0) >= 70 ? 'success' : 
                          (attempt.percentage || 0) >= 50 ? 'warning' : 'danger'
                        }`}>
                          {attempt.percentage || 0}%
                        </span>
                      </td>
                      <td>{new Date(attempt.completed_at || attempt.started_at).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge bg-${attempt.completed_at ? 'success' : 'warning'}`}>
                          {attempt.completed_at ? 'Completed' : 'In Progress'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted text-center">No quiz attempts yet. Start taking quizzes to see your progress!</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default PerformanceDashboard