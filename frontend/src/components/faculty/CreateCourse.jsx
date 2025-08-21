import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { facultyAPI } from "../../services/api"
import { toast } from "react-toastify"

const CreateCourse = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "beginner",
    duration_hours: "",
    price: "0.00",
    thumbnail: null,
  })

  const categories = [
    { id: 1, name: "Programming" },
    { id: 2, name: "Mathematics" },
    { id: 3, name: "Science" },
    { id: 4, name: "Literature" },
    { id: 5, name: "History" }
  ]

  const handleChange = (e) => {
    const { name, value, type, files } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    console.log("Form submitted with data:", formData)

    try {
      // Validate required fields
      if (!formData.title || !formData.description || !formData.category || !formData.duration_hours) {
        const msg = "Please fill in all required fields"
        toast.error(msg)
        setLoading(false)
        return
      }

      const submitData = new FormData()
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null && formData[key] !== "") {
          if (key === 'category') {
            submitData.append(key, parseInt(formData[key]))
          } else if (key === 'duration_hours') {
            submitData.append(key, parseInt(formData[key]))
          } else if (key === 'price') {
            submitData.append(key, parseFloat(formData[key]))
          } else {
            submitData.append(key, formData[key])
          }
        }
      })
      
      console.log("Submitting data:", Object.fromEntries(submitData))
      
      const response = await facultyAPI.createCourse(submitData)
      console.log("Course creation response:", response)
      
      const successMsg = "Course created successfully!"
      toast.success(successMsg)
      navigate("/faculty/courses")
    } catch (error) {
      console.error("Failed to create course:", error)
      console.error("Error response:", error.response)
      
      let errorMessage = "Failed to create course"
      if (error.response?.data) {
        if (error.response.data.details) {
          errorMessage = JSON.stringify(error.response.data.details)
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error
        }
      } else if (error.message) {
        errorMessage = error.message
      }
      
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Create New Course</h2>
        <button className="btn btn-secondary" onClick={() => navigate("/faculty/courses")}>
          <i className="fas fa-arrow-left me-2"></i>
          Back to Courses
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="title" className="form-label">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">
                    Description *
                  </label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="category" className="form-label">
                      Category *
                    </label>
                    <select
                      className="form-select"
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id.toString()}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="difficulty" className="form-label">
                      Difficulty Level *
                    </label>
                    <select
                      className="form-select"
                      id="difficulty"
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      required
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="duration_hours" className="form-label">
                      Duration (Hours) *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="duration_hours"
                      name="duration_hours"
                      value={formData.duration_hours}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="price" className="form-label">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      placeholder="Enter price in INR"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="thumbnail" className="form-label">
                    Course Thumbnail
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    id="thumbnail"
                    name="thumbnail"
                    accept="image/*"
                    onChange={handleChange}
                  />
                  <div className="form-text">Upload an image to represent your course (optional)</div>
                </div>

                <div className="d-flex gap-3">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>
                        Create Course
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate("/faculty/courses")}
                    disabled={loading}
                  >
                    Cancel
                  </button>

                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateCourse