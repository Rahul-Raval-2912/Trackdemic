import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { facultyAPI, adminAPI } from "../../services/api"
import { toast } from "react-toastify"

const Students = () => {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchStudents()
  }, [])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        fetchStudents(searchTerm)
      } else {
        fetchStudents()
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const fetchStudents = async (search = '') => {
    try {
      // Use faculty-specific endpoint to get students
      const params = search ? { search } : {}
      const response = await facultyAPI.getStudentsList(params)
      setStudents(response.data || [])
    } catch (error) {
      console.error("Failed to fetch students:", error)
      toast.error("Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  const viewStudentPerformance = (studentId) => {
    navigate(`/faculty/students/${studentId}/performance`)
  }

  // Using server-side search, so no need for client-side filtering
  const filteredStudents = students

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
        <h2>All Students</h2>
      </div>

      {/* Search */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <label htmlFor="search" className="form-label">Search Students</label>
              <input
                type="text"
                className="form-control"
                id="search"
                placeholder="Search by name, username, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Students ({filteredStudents.length})</h5>
        </div>
        <div className="card-body">
          {filteredStudents.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img
                            src={student.profile_picture || "/placeholder-user.jpg"}
                            alt={student.username}
                            className="rounded-circle me-3"
                            style={{ width: "40px", height: "40px", objectFit: "cover" }}
                          />
                          <div>
                            <h6 className="mb-0">
                              {student.first_name} {student.last_name}
                            </h6>
                            <small className="text-muted">@{student.username}</small>
                          </div>
                        </div>
                      </td>
                      <td>{student.email}</td>
                      <td>{new Date(student.date_joined).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge bg-${student.is_active ? 'success' : 'secondary'}`}>
                          {student.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-info btn-sm"
                          onClick={() => viewStudentPerformance(student.id)}
                          title="View Performance"
                        >
                          <i className="fas fa-chart-line me-1"></i>
                          Performance
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4">
              <i className="fas fa-users fa-3x text-muted mb-3"></i>
              <h5>No students found</h5>
              <p className="text-muted">
                {searchTerm 
                  ? "Try adjusting your search criteria" 
                  : "No students registered yet"
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Students