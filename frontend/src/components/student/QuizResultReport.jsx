import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { quizAPI } from "../../services/api"
import { toast } from "react-toastify"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const QuizResultReport = () => {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (attemptId) {
      fetchQuizAttempt()
    }
  }, [attemptId])

  const fetchQuizAttempt = async () => {
    try {
      // Since we don't have a specific endpoint, we'll get all attempts and find the one we need
      const response = await quizAPI.getMyAttempts()
      const attempts = response.data.results || response.data || []
      const foundAttempt = attempts.find(a => a.id.toString() === attemptId)
      
      if (foundAttempt) {
        setAttempt(foundAttempt)
      } else {
        toast.error("Quiz attempt not found")
        navigate("/student/quizzes")
      }
    } catch (error) {
      console.error("Failed to fetch quiz attempt:", error)
      toast.error("Failed to load quiz results")
      navigate("/student/quizzes")
    } finally {
      setLoading(false)
    }
  }

  const getPerformanceLevel = (percentage) => {
    if (percentage >= 90) return { level: "Excellent", color: "success", icon: "star" }
    if (percentage >= 70) return { level: "Good", color: "info", icon: "thumbs-up" }
    if (percentage >= 50) return { level: "Average", color: "warning", icon: "minus-circle" }
    return { level: "Needs Improvement", color: "danger", icon: "exclamation-triangle" }
  }

  const getScoreDistributionData = () => {
    if (!attempt) return null

    const correctAnswers = attempt.correct_answers || 0
    const totalQuestions = attempt.total_questions || 0
    const incorrectAnswers = totalQuestions - correctAnswers

    return {
      labels: ['Correct Answers', 'Incorrect Answers'],
      datasets: [
        {
          data: [correctAnswers, incorrectAnswers],
          backgroundColor: [
            'rgba(75, 192, 192, 0.6)',
            'rgba(255, 99, 132, 0.6)',
          ],
          borderColor: [
            'rgba(75, 192, 192, 1)',
            'rgba(255, 99, 132, 1)',
          ],
          borderWidth: 1,
        },
      ],
    }
  }

  const getTimeAnalysisData = () => {
    if (!attempt) return null

    const timeSpent = attempt.time_taken_minutes || 0
    const timeLimit = attempt.quiz?.time_limit_minutes || 60
    const timeRemaining = Math.max(0, timeLimit - timeSpent)

    return {
      labels: ['Time Used', 'Time Remaining'],
      datasets: [
        {
          label: 'Minutes',
          data: [timeSpent, timeRemaining],
          backgroundColor: [
            'rgba(54, 162, 235, 0.6)',
            'rgba(201, 203, 207, 0.6)',
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(201, 203, 207, 1)',
          ],
          borderWidth: 1,
        },
      ],
    }
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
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

  if (!attempt) {
    return (
      <div className="text-center py-5">
        <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
        <h4>Quiz Result Not Found</h4>
        <p className="text-muted">The quiz result you're looking for doesn't exist.</p>
        <button className="btn btn-primary" onClick={() => navigate("/student/quizzes")}>
          Back to Quizzes
        </button>
      </div>
    )
  }

  const performance = getPerformanceLevel(attempt.percentage || 0)
  const scoreData = getScoreDistributionData()
  const timeData = getTimeAnalysisData()

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Quiz Result Report</h2>
          <p className="text-muted">{attempt.quiz?.title || 'Quiz Result'}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/student/quizzes")}>
          <i className="fas fa-arrow-left me-2"></i>
          Back to Quizzes
        </button>
      </div>

      {/* Overall Performance Card */}
      <div className="card mb-4">
        <div className="card-body text-center">
          <div className="row">
            <div className="col-md-3">
              <h1 className={`display-4 text-${performance.color}`}>
                {attempt.percentage || 0}%
              </h1>
              <p className="text-muted">Overall Score</p>
            </div>
            <div className="col-md-3">
              <h3 className={`text-${performance.color}`}>
                <i className={`fas fa-${performance.icon} me-2`}></i>
                {performance.level}
              </h3>
              <p className="text-muted">Performance Level</p>
            </div>
            <div className="col-md-3">
              <h3>{attempt.correct_answers || 0}/{attempt.total_questions || 0}</h3>
              <p className="text-muted">Correct Answers</p>
            </div>
            <div className="col-md-3">
              <h3>{attempt.time_taken_minutes || 0} min</h3>
              <p className="text-muted">Time Taken</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Answer Distribution</h5>
            </div>
            <div className="card-body">
              {scoreData && <Doughnut data={scoreData} options={chartOptions} />}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Time Analysis</h5>
            </div>
            <div className="card-body">
              {timeData && <Bar data={timeData} options={chartOptions} />}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Performance Analysis</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <h6>Strengths</h6>
                  <ul className="list-unstyled">
                    {(attempt.percentage || 0) >= 70 && (
                      <li className="text-success">
                        <i className="fas fa-check me-2"></i>
                        Good overall understanding
                      </li>
                    )}
                    {(attempt.time_taken_minutes || 0) < (attempt.quiz?.time_limit_minutes || 60) * 0.8 && (
                      <li className="text-success">
                        <i className="fas fa-check me-2"></i>
                        Efficient time management
                      </li>
                    )}
                    {(attempt.correct_answers || 0) > (attempt.total_questions || 0) * 0.5 && (
                      <li className="text-success">
                        <i className="fas fa-check me-2"></i>
                        Answered majority correctly
                      </li>
                    )}
                  </ul>
                </div>
                <div className="col-md-6">
                  <h6>Areas for Improvement</h6>
                  <ul className="list-unstyled">
                    {(attempt.percentage || 0) < 70 && (
                      <li className="text-warning">
                        <i className="fas fa-exclamation-triangle me-2"></i>
                        Review course material
                      </li>
                    )}
                    {(attempt.time_taken_minutes || 0) > (attempt.quiz?.time_limit_minutes || 60) * 0.9 && (
                      <li className="text-warning">
                        <i className="fas fa-clock me-2"></i>
                        Work on time management
                      </li>
                    )}
                    {(attempt.percentage || 0) < 50 && (
                      <li className="text-danger">
                        <i className="fas fa-times me-2"></i>
                        Consider retaking the quiz
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Quiz Information</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <strong>Course:</strong>
                <p className="text-muted">{attempt.quiz?.course?.title || 'Unknown Course'}</p>
              </div>
              <div className="mb-3">
                <strong>Quiz:</strong>
                <p className="text-muted">{attempt.quiz?.title || 'Unknown Quiz'}</p>
              </div>
              <div className="mb-3">
                <strong>Completed:</strong>
                <p className="text-muted">
                  {attempt.completed_at 
                    ? new Date(attempt.completed_at).toLocaleString()
                    : 'In Progress'
                  }
                </p>
              </div>
              <div className="mb-3">
                <strong>Difficulty:</strong>
                <span className={`badge bg-${
                  attempt.quiz?.difficulty === 'easy' ? 'success' :
                  attempt.quiz?.difficulty === 'medium' ? 'warning' : 'danger'
                }`}>
                  {attempt.quiz?.difficulty || 'Unknown'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card mt-4">
        <div className="card-header">
          <h5 className="mb-0">Recommendations</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-12">
              {(attempt.percentage || 0) >= 90 ? (
                <div className="alert alert-success">
                  <h6><i className="fas fa-trophy me-2"></i>Excellent Performance!</h6>
                  <p>You've mastered this topic. Consider helping other students or exploring advanced topics.</p>
                </div>
              ) : (attempt.percentage || 0) >= 70 ? (
                <div className="alert alert-info">
                  <h6><i className="fas fa-thumbs-up me-2"></i>Good Job!</h6>
                  <p>You have a solid understanding. Review the questions you missed to improve further.</p>
                </div>
              ) : (attempt.percentage || 0) >= 50 ? (
                <div className="alert alert-warning">
                  <h6><i className="fas fa-book me-2"></i>Keep Studying!</h6>
                  <p>You're on the right track. Review the course material and practice more questions.</p>
                </div>
              ) : (
                <div className="alert alert-danger">
                  <h6><i className="fas fa-study me-2"></i>More Practice Needed</h6>
                  <p>Consider reviewing the course material thoroughly and retaking the quiz when ready.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuizResultReport