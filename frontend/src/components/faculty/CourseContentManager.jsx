import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { facultyAPI } from "../../services/api"
import { toast } from "react-toastify"

const CourseContentManager = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('content')
  const [showAddModule, setShowAddModule] = useState(false)
  const [showAddLesson, setShowAddLesson] = useState(null)
  const [expandedModule, setExpandedModule] = useState(null)
  const [editingModule, setEditingModule] = useState(null)
  const [editingLesson, setEditingLesson] = useState(null)

  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    order: 1
  })

  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    lesson_type: 'video',
    duration_minutes: 10,
    video_url: '',
    pdf_file: null,
    is_free: false,
    order: 1
  })

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  const fetchCourse = async () => {
    try {
      const [courseResponse, modulesResponse] = await Promise.all([
        facultyAPI.getCourse(courseId),
        facultyAPI.getModules(courseId)
      ])
      setCourse(courseResponse.data)
      setModules(modulesResponse.data || [])
    } catch (error) {
      console.error("Failed to fetch course:", error)
      toast.error("Failed to load course")
      navigate("/faculty/courses")
    } finally {
      setLoading(false)
    }
  }

  const handleAddModule = async (e) => {
    e.preventDefault()
    try {
      const response = await facultyAPI.createModule(courseId, moduleForm)
      setModules([...modules, { ...response.data, lessons: [] }])
      setModuleForm({ title: '', description: '', order: modules.length + 1 })
      setShowAddModule(false)
      toast.success("Module added successfully!")
    } catch (error) {
      console.error("Failed to add module:", error)
      toast.error("Failed to add module")
    }
  }

  const handleAddLesson = async (e, moduleId) => {
    e.preventDefault()
    try {
      const response = await facultyAPI.createLesson(moduleId, lessonForm)
      setModules(modules.map(module => 
        module.id === moduleId 
          ? { ...module, lessons: [...(module.lessons || []), response.data] }
          : module
      ))
      
      setLessonForm({
        title: '',
        content: '',
        lesson_type: 'video',
        duration_minutes: 10,
        video_url: '',
        pdf_file: null,
        is_free: false,
        order: 1
      })
      setShowAddLesson(null)
      toast.success("Lesson added successfully!")
    } catch (error) {
      console.error("Failed to add lesson:", error)
      toast.error("Failed to add lesson")
    }
  }

  const handleEditModule = async (e, moduleId) => {
    e.preventDefault()
    try {
      const response = await facultyAPI.updateModule(moduleId, moduleForm)
      setModules(modules.map(module => 
        module.id === moduleId ? response.data : module
      ))
      setEditingModule(null)
      setModuleForm({ title: '', description: '', order: 1 })
      toast.success("Module updated successfully!")
    } catch (error) {
      console.error("Failed to update module:", error)
      toast.error("Failed to update module")
    }
  }

  const handleDeleteModule = async (moduleId) => {
    if (window.confirm('Are you sure you want to delete this module?')) {
      try {
        await facultyAPI.deleteModule(moduleId)
        setModules(modules.filter(module => module.id !== moduleId))
        toast.success("Module deleted successfully!")
      } catch (error) {
        console.error("Failed to delete module:", error)
        toast.error("Failed to delete module")
      }
    }
  }

  const handleDeleteLesson = async (lessonId, moduleId) => {
    if (window.confirm('Are you sure you want to delete this lesson?')) {
      try {
        await facultyAPI.deleteLesson(lessonId)
        setModules(modules.map(module => 
          module.id === moduleId 
            ? { ...module, lessons: module.lessons.filter(lesson => lesson.id !== lessonId) }
            : module
        ))
        toast.success("Lesson deleted successfully!")
      } catch (error) {
        console.error("Failed to delete lesson:", error)
        toast.error("Failed to delete lesson")
      }
    }
  }

  const startEditModule = (module) => {
    setModuleForm({
      title: module.title,
      description: module.description,
      order: module.order
    })
    setEditingModule(module.id)
  }

  const toggleModule = (moduleId) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId)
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

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <button className="btn btn-link p-0" onClick={() => navigate("/faculty/courses")}>
                  My Courses
                </button>
              </li>
              <li className="breadcrumb-item active">{course?.title}</li>
            </ol>
          </nav>
          <h2>Course Content Manager</h2>
          <p className="text-muted">{course?.title}</p>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <i className="fas fa-book me-2"></i>
            Course Content
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <i className="fas fa-users me-2"></i>
            Students ({course?.enrolled_count || 0})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <i className="fas fa-chart-bar me-2"></i>
            Analytics
          </button>
        </li>
      </ul>

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4>Course Modules</h4>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddModule(true)}
            >
              <i className="fas fa-plus me-2"></i>
              Add Module
            </button>
          </div>

          {/* Edit Module Form */}
          {editingModule && (
            <div className="card mb-4">
              <div className="card-header">
                <h5>Edit Module</h5>
              </div>
              <div className="card-body">
                <form onSubmit={(e) => handleEditModule(e, editingModule)}>
                  <div className="row">
                    <div className="col-md-8">
                      <div className="mb-3">
                        <label className="form-label">Module Title *</label>
                        <input
                          type="text"
                          className="form-control"
                          value={moduleForm.title}
                          onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={moduleForm.description}
                          onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb-3">
                        <label className="form-label">Order</label>
                        <input
                          type="number"
                          className="form-control"
                          value={moduleForm.order}
                          onChange={(e) => setModuleForm({...moduleForm, order: parseInt(e.target.value)})}
                          min="1"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary">Update Module</button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingModule(null)
                        setModuleForm({ title: '', description: '', order: 1 })
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Add Module Form */}
          {showAddModule && (
            <div className="card mb-4">
              <div className="card-header">
                <h5>Add New Module</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddModule}>
                  <div className="row">
                    <div className="col-md-8">
                      <div className="mb-3">
                        <label className="form-label">Module Title *</label>
                        <input
                          type="text"
                          className="form-control"
                          value={moduleForm.title}
                          onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={moduleForm.description}
                          onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb-3">
                        <label className="form-label">Order</label>
                        <input
                          type="number"
                          className="form-control"
                          value={moduleForm.order}
                          onChange={(e) => setModuleForm({...moduleForm, order: parseInt(e.target.value)})}
                          min="1"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary">Add Module</button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setShowAddModule(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modules List */}
          <div className="accordion">
            {modules.map((module, index) => (
              <div key={module.id} className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className={`accordion-button ${expandedModule !== module.id ? 'collapsed' : ''}`}
                    onClick={() => toggleModule(module.id)}
                  >
                    <div className="d-flex justify-content-between align-items-center w-100 me-3">
                      <div>
                        <strong>Module {index + 1}: {module.title}</strong>
                        <br />
                        <small className="text-muted">
                          {module.lessons?.length || 0} lessons
                        </small>
                      </div>
                      <div className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => startEditModule(module)}
                          title="Edit Module"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteModule(module.id)}
                          title="Delete Module"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </button>
                </h2>
                
                {expandedModule === module.id && (
                  <div className="accordion-body">
                    {module.description && (
                      <p className="text-muted mb-3">{module.description}</p>
                    )}

                    {/* Add Lesson Button */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6>Lessons</h6>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setShowAddLesson(module.id)}
                      >
                        <i className="fas fa-plus me-1"></i>
                        Add Lesson
                      </button>
                    </div>

                    {/* Add Lesson Form */}
                    {showAddLesson === module.id && (
                      <div className="card mb-3">
                        <div className="card-body">
                          <form onSubmit={(e) => handleAddLesson(e, module.id)}>
                            <div className="row">
                              <div className="col-md-6">
                                <div className="mb-3">
                                  <label className="form-label">Lesson Title *</label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={lessonForm.title}
                                    onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})}
                                    required
                                  />
                                </div>
                              </div>
                              <div className="col-md-3">
                                <div className="mb-3">
                                  <label className="form-label">Type *</label>
                                  <select
                                    className="form-select"
                                    value={lessonForm.lesson_type}
                                    onChange={(e) => setLessonForm({...lessonForm, lesson_type: e.target.value})}
                                  >
                                    <option value="video">📹 Video</option>
                                    <option value="text">📄 Reading</option>
                                    <option value="pdf">📎 PDF</option>
                                    <option value="quiz">❓ Quiz</option>
                                    <option value="assignment">📝 Assignment</option>
                                  </select>
                                </div>
                              </div>
                              <div className="col-md-3">
                                <div className="mb-3">
                                  <label className="form-label">Duration (min)</label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    value={lessonForm.duration_minutes}
                                    onChange={(e) => setLessonForm({...lessonForm, duration_minutes: parseInt(e.target.value)})}
                                    min="1"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Content based on type */}
                            {lessonForm.lesson_type === 'video' && (
                              <div className="mb-3">
                                <label className="form-label">Video URL</label>
                                <input
                                  type="url"
                                  className="form-control"
                                  placeholder="https://youtube.com/watch?v=..."
                                  value={lessonForm.video_url}
                                  onChange={(e) => setLessonForm({...lessonForm, video_url: e.target.value})}
                                />
                              </div>
                            )}

                            {lessonForm.lesson_type === 'pdf' && (
                              <div className="mb-3">
                                <label className="form-label">PDF File</label>
                                <input
                                  type="file"
                                  className="form-control"
                                  accept=".pdf"
                                  onChange={(e) => setLessonForm({...lessonForm, pdf_file: e.target.files[0]})}
                                />
                              </div>
                            )}

                            <div className="mb-3">
                              <label className="form-label">Content/Description</label>
                              <textarea
                                className="form-control"
                                rows="3"
                                value={lessonForm.content}
                                onChange={(e) => setLessonForm({...lessonForm, content: e.target.value})}
                              />
                            </div>

                            <div className="mb-3">
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={lessonForm.is_free}
                                  onChange={(e) => setLessonForm({...lessonForm, is_free: e.target.checked})}
                                />
                                <label className="form-check-label">
                                  Free Preview (accessible without enrollment)
                                </label>
                              </div>
                            </div>

                            <div className="d-flex gap-2">
                              <button type="submit" className="btn btn-primary btn-sm">
                                Add Lesson
                              </button>
                              <button 
                                type="button" 
                                className="btn btn-secondary btn-sm"
                                onClick={() => setShowAddLesson(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* Lessons List */}
                    {module.lessons && module.lessons.length > 0 ? (
                      <div className="list-group">
                        {module.lessons.map((lesson, lessonIndex) => (
                          <div key={lesson.id} className="list-group-item">
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center">
                                <span className="me-3">
                                  {lesson.lesson_type === 'video' && '📹'}
                                  {lesson.lesson_type === 'text' && '📄'}
                                  {lesson.lesson_type === 'pdf' && '📎'}
                                  {lesson.lesson_type === 'quiz' && '❓'}
                                  {lesson.lesson_type === 'assignment' && '📝'}
                                </span>
                                <div>
                                  <h6 className="mb-1">{lessonIndex + 1}. {lesson.title}</h6>
                                  <small className="text-muted">
                                    {lesson.duration_minutes} min • {lesson.lesson_type}
                                    {lesson.is_free && <span className="badge bg-success ms-2">Free</span>}
                                  </small>
                                </div>
                              </div>
                              <div className="d-flex gap-1">
                                <button 
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => {
                                    // Add edit lesson functionality here
                                    toast.info('Lesson editing coming soon!')
                                  }}
                                  title="Edit Lesson"
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button 
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => handleDeleteLesson(lesson.id, module.id)}
                                  title="Delete Lesson"
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                                {lesson.lesson_type === 'quiz' && (
                                  <button 
                                    className="btn btn-outline-success btn-sm"
                                    onClick={() => navigate(`/faculty/quizzes/create?lesson=${lesson.id}`)}
                                    title="Create Quiz"
                                  >
                                    <i className="fas fa-plus"></i>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">No lessons added yet.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {modules.length === 0 && (
            <div className="text-center py-5">
              <i className="fas fa-book-open fa-3x text-muted mb-3"></i>
              <h5>No modules created yet</h5>
              <p className="text-muted">Start building your course by adding modules and lessons.</p>
            </div>
          )}
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="card">
          <div className="card-header">
            <h5>Enrolled Students</h5>
          </div>
          <div className="card-body">
            <div className="text-center py-4">
              <i className="fas fa-users fa-3x text-muted mb-3"></i>
              <h5>Student management coming soon</h5>
              <p className="text-muted">View and manage students enrolled in this course.</p>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="card">
          <div className="card-header">
            <h5>Course Analytics</h5>
          </div>
          <div className="card-body">
            <div className="text-center py-4">
              <i className="fas fa-chart-bar fa-3x text-muted mb-3"></i>
              <h5>Analytics coming soon</h5>
              <p className="text-muted">Track student progress and course performance.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CourseContentManager