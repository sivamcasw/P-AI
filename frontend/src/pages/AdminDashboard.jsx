import { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../auth/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);

  const [courseForm, setCourseForm] = useState({ course_name: "", description: "", duration: "", fee: "" });
  const [batchForm, setBatchForm] = useState({ course_id: "", batch_name: "", start_time: "" });
  const [syllabusFile, setSyllabusFile] = useState({});
  const [message, setMessage] = useState("");

  async function refreshAll() {
    const [c, b, e, u] = await Promise.all([
      client.get("/courses"),
      client.get("/batches"),
      client.get("/enrollments"),
      client.get("/memberships/users"),
    ]);
    setCourses(c.data);
    setBatches(b.data);
    setEnrollments(e.data);
    setUsers(u.data);
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function createCourse(e) {
    e.preventDefault();
    await client.post("/courses", {
      ...courseForm,
      fee: courseForm.fee ? Number(courseForm.fee) : null,
    });
    setCourseForm({ course_name: "", description: "", duration: "", fee: "" });
    setMessage("Course created");
    refreshAll();
  }

  async function createBatch(e) {
    e.preventDefault();
    await client.post("/batches", {
      ...batchForm,
      course_id: Number(batchForm.course_id),
      start_time: new Date(batchForm.start_time).toISOString(),
    });
    setBatchForm({ course_id: "", batch_name: "", start_time: "" });
    setMessage("Batch scheduled");
    refreshAll();
  }

  async function uploadSyllabus(courseId) {
    const file = syllabusFile[courseId];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    await client.post(`/courses/${courseId}/syllabus`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setMessage("Syllabus uploaded");
    refreshAll();
  }

  async function updateUserStatus(userId, status) {
    await client.patch(`/memberships/users/${userId}/status?status=${status}`);
    refreshAll();
  }

  return (
    <div className="dashboard">
      <header>
        <h1>P-AI Academy — Admin Dashboard</h1>
        <div className="header-actions">
          <ThemeToggle />
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {message && <p className="success">{message}</p>}

      <section>
        <h2>Create New Course</h2>
        <form onSubmit={createCourse} className="inline-form">
          <input
            placeholder="Course name"
            value={courseForm.course_name}
            onChange={(e) => setCourseForm({ ...courseForm, course_name: e.target.value })}
            required
          />
          <input
            placeholder="Duration (e.g. 6 weeks)"
            value={courseForm.duration}
            onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
          />
          <input
            placeholder="Fee"
            type="number"
            value={courseForm.fee}
            onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })}
          />
          <textarea
            placeholder="Description / course details"
            value={courseForm.description}
            onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
          />
          <button type="submit">Create Course</button>
        </form>
      </section>

      <section>
        <h2>Courses &amp; Syllabus Upload</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Duration</th>
              <th>Fee</th>
              <th>Syllabus</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.course_id}>
                <td>{c.course_name}</td>
                <td>{c.duration}</td>
                <td>{c.fee}</td>
                <td>
                  {c.syllabus_path ? "Uploaded" : "None"}
                  <input
                    type="file"
                    onChange={(e) =>
                      setSyllabusFile({ ...syllabusFile, [c.course_id]: e.target.files[0] })
                    }
                  />
                  <button onClick={() => uploadSyllabus(c.course_id)}>Upload</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Set Batch Start Time</h2>
        <form onSubmit={createBatch} className="inline-form">
          <select
            value={batchForm.course_id}
            onChange={(e) => setBatchForm({ ...batchForm, course_id: e.target.value })}
            required
          >
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.course_name}
              </option>
            ))}
          </select>
          <input
            placeholder="Batch name"
            value={batchForm.batch_name}
            onChange={(e) => setBatchForm({ ...batchForm, batch_name: e.target.value })}
            required
          />
          <input
            type="datetime-local"
            value={batchForm.start_time}
            onChange={(e) => setBatchForm({ ...batchForm, start_time: e.target.value })}
            required
          />
          <button type="submit">Schedule Batch</button>
        </form>

        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Start Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((b) => (
              <tr key={b.batch_id}>
                <td>{b.batch_name}</td>
                <td>{new Date(b.start_time).toLocaleString()}</td>
                <td>{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Manage User Membership</h2>
        <table>
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.user_id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.role_name}</td>
                <td>{u.status}</td>
                <td>
                  <select value={u.status} onChange={(e) => updateUserStatus(u.user_id, e.target.value)}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>View Enrollments</h2>
        <table>
          <thead>
            <tr>
              <th>Enrollment ID</th>
              <th>User ID</th>
              <th>Batch ID</th>
              <th>Status</th>
              <th>Enrolled At</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e.enrollment_id}>
                <td>{e.enrollment_id}</td>
                <td>{e.user_id}</td>
                <td>{e.batch_id}</td>
                <td>{e.status}</td>
                <td>{new Date(e.enrolled_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
