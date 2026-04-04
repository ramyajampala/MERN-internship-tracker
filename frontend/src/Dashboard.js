import { useState, useEffect } from "react";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
const Dashboard = () => {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    company: "",
    stack: "",
    date: "",
    status: ""
  });
  const [search, setSearch] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const navigate = useNavigate()
  // Load data
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("entries")) || [];
    setEntries(data);
  }, []);

  // Save data
  const saveData = (data) => {
    setEntries(data);
    localStorage.setItem("entries", JSON.stringify(data));
  };

  // Handle input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add / Update
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editIndex !== null) {
      const updated = [...entries];
      updated[editIndex] = form;
      saveData(updated);
      setEditIndex(null);
    } else {
      saveData([...entries, form]);
    }

    setForm({ company: "", stack: "", date: "", status: "" });
  };

  // Edit
  const handleEdit = (index) => {
    setForm(entries[index]);
    setEditIndex(index);
  };

  // Delete
  const handleDelete = (index) => {
    const updated = entries.filter((_, i) => i !== index);
    saveData(updated);
  };

  // Filter
  const filtered = entries.filter((item) =>
    item.company.toLowerCase().includes(search.toLowerCase())
  );

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login")
  };

  return (
    <div className="dashboard">

      {/* Header */}
      <div className="header">
  <h2>Internship Tracker 🚀</h2>
  <button className="logout-btn" onClick={handleLogout}>
    Logout
  </button>
</div>

      {/* Search */}
      <input
        className="search"
        type="text"
        placeholder="Search by company..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Form */}
      <form className="form" onSubmit={handleSubmit}>
        <input
          name="company"
          placeholder="Company"
          value={form.company}
          onChange={handleChange}
          required
        />

        <input
          name="stack"
          placeholder="Tech Stack"
          value={form.stack}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          required
        >
          <option value="">Status</option>
          <option value="Applied">Applied</option>
          <option value="Interview">Interview</option>
          <option value="Selected">Selected</option>
          <option value="Rejected">Rejected</option>
        </select>

        <button type="submit">
          {editIndex !== null ? "Update" : "Add"}
        </button>
      </form>

      {/* Table */}
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Stack</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filtered.length > 0 ? (
            filtered.map((item, index) => (
              <tr key={index}>
                <td>{item.company}</td>
                <td>{item.stack}</td>
                <td>{item.date}</td>
                <td>{item.status}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(index)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(index)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No data found</td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
};

export default Dashboard;