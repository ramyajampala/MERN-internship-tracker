
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import {
    Briefcase, Plus, Search, LogOut, MapPin,
    Calendar, ExternalLink, Pencil, Trash2,
    X, LayoutDashboard, CheckCircle, Clock, Send
} from "lucide-react";

const initialForm = {
    company_name: "",
    role: "",
    location: "",
    application_date: "",
    status: "Applied",
    job_link: "",
    notes: ""
};

function Dashboard() {
    const navigate = useNavigate();

    const [internships, setInternships] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    // Logout
    const handleLogout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    }, [navigate]);

    // Fetch internships
    const fetchInternships = useCallback(async () => {
        try {
            setLoading(true);

            const response = await API.get("/internships");

            setInternships(response.data);
            setError("");
        } catch (err) {
            if (err.response?.status === 401) {
                handleLogout();
                return;
            }

            setError("Unable to load internships.");
        } finally {
            setLoading(false);
        }
    }, [handleLogout]);

    // Authentication check
    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchInternships();
    }, [fetchInternships, navigate]);

    // Form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Open add form
    const openAddForm = () => {
        setEditingId(null);
        setFormData(initialForm);
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = (internship) => {
        setEditingId(internship.id);

        setFormData({
            company_name: internship.company_name || "",
            role: internship.role || "",
            location: internship.location || "",
            application_date: internship.application_date
                ? internship.application_date.substring(0, 10)
                : "",
            status: internship.status || "Applied",
            job_link: internship.job_link || "",
            notes: internship.notes || ""
        });

        setShowForm(true);
    };

    // Add or update internship
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await API.put(`/internships/${editingId}`, formData);
            } else {
                await API.post("/internships", formData);
            }

            setShowForm(false);
            setFormData(initialForm);
            setEditingId(null);

            fetchInternships();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to save internship."
            );
        }
    };

    // Delete internship
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this internship?")) {
            return;
        }

        try {
            await API.delete(`/internships/${id}`);
            fetchInternships();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete internship."
            );
        }
    };

    // Search and filter
    const filteredInternships = internships.filter((item) => {
        const matchesSearch =
            item.company_name.toLowerCase().includes(search.toLowerCase()) ||
            item.role.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || item.status === filter;

        return matchesSearch && matchesFilter;
    });

    // Dashboard statistics
    const applied = internships.filter(
        i => i.status === "Applied"
    ).length;

    const interview = internships.filter(
        i => i.status === "Interview"
    ).length;

    const selected = internships.filter(
        i => i.status === "Selected"
    ).length;

    return (
        <div className="dashboard">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <Briefcase size={24} />
                    </div>
                    <span>InternTrack</span>
                </div>

                <div className="sidebar-menu">
                    <div className="sidebar-link active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </div>
                </div>

                <div className="sidebar-bottom">

                    <div className="profile-info">
                        <div className="avatar">
                            {(user.name || "U").charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name || "User"}</strong>
                            <small>Internship Tracker</small>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>
            </aside>

            {/* Main Dashboard */}
            <main className="dashboard-main">

                <header className="topbar">

                    <div>
                        <h1>Dashboard</h1>
                        <p>
                            Track your applications and career progress.
                        </p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={openAddForm}
                    >
                        <Plus size={19} />
                        Add Internship
                    </button>

                </header>

                {/* Welcome Section */}
                <section className="welcome-section">

                    <div>
                        <h2>
                            Welcome back, {user.name || "there"}! 👋
                        </h2>

                        <p>
                            Keep moving forward. Your next opportunity is waiting.
                        </p>
                    </div>

                    <Briefcase size={45} />

                </section>

                {/* Statistics */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <Briefcase />
                        </div>
                        <p>Total Applications</p>
                        <h2>{internships.length}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <Send />
                        </div>
                        <p>Applied</p>
                        <h2>{applied}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon orange">
                            <Clock />
                        </div>
                        <p>Interviews</p>
                        <h2>{interview}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon green">
                            <CheckCircle />
                        </div>
                        <p>Selected</p>
                        <h2>{selected}</h2>
                    </div>

                </section>

                {/* Applications */}
                <section className="applications-section">

                    <div className="section-heading">
                        <div>
                            <h2>Your Applications</h2>
                            <p>
                                Manage and monitor your internship journey.
                            </p>
                        </div>
                    </div>

                    {/* Search and Filter */}
                    <div className="toolbar">

                        <div className="search-box">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search company or role..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                        </select>

                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {/* Loading and Application List */}
                    {loading ? (

                        <div className="empty-state">
                            Loading applications...
                        </div>

                    ) : filteredInternships.length === 0 ? (

                        <div className="empty-state">
                            <Briefcase size={42} />

                            <h3>No applications found</h3>

                            <p>
                                Add your first internship to start tracking your progress.
                            </p>

                            <button
                                className="primary-button"
                                onClick={openAddForm}
                            >
                                <Plus size={18} />
                                Add Internship
                            </button>
                        </div>

                    ) : (

                        <div className="internship-list">

                            {filteredInternships.map((item) => (

                                <div
                                    className="internship-card"
                                    key={item.id}
                                >

                                    <div className="company-icon">
                                        <Briefcase size={23} />
                                    </div>

                                    <div className="internship-details">

                                        <div className="card-title-row">

                                            <h3>{item.company_name}</h3>

                                            <span
                                                className={`status ${item.status.toLowerCase()}`}
                                            >
                                                {item.status}
                                            </span>

                                        </div>

                                        <p className="job-role">
                                            {item.role}
                                        </p>

                                        <div className="job-meta">

                                            {item.location && (
                                                <span>
                                                    <MapPin size={14} />
                                                    {item.location}
                                                </span>
                                            )}

                                            {item.application_date && (
                                                <span>
                                                    <Calendar size={14} />
                                                    {new Date(
                                                        item.application_date
                                                    ).toLocaleDateString()}
                                                </span>
                                            )}

                                        </div>

                                        {item.notes && (
                                            <p className="job-notes">
                                                {item.notes}
                                            </p>
                                        )}

                                        {item.job_link && (
                                            <a
                                                className="job-link"
                                                href={item.job_link}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                View Job
                                                <ExternalLink size={13} />
                                            </a>
                                        )}

                                    </div>

                                    {/* Card Actions */}
                                    <div className="card-actions">

                                        <button
                                            title="Edit"
                                            onClick={() => openEditForm(item)}
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            title="Delete"
                                            className="delete-action"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

            {/* Add / Edit Modal */}
            {showForm && (

                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Internship"
                                        : "Add Internship"}
                                </h2>

                                <p>Enter your application details.</p>
                            </div>

                            <button
                                className="close-button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="form-grid">

                                <div className="form-field">
                                    <label>Company Name *</label>

                                    <input
                                        name="company_name"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                        placeholder="e.g. Google"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label>Job Role *</label>

                                    <input
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        placeholder="e.g. Software Engineer Intern"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label>Location</label>

                                    <input
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Bangalore"
                                    />
                                </div>

                                <div className="form-field">
                                    <label>Application Date</label>

                                    <input
                                        type="date"
                                        name="application_date"
                                        value={formData.application_date}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-field">
                                    <label>Application Status</label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option>Applied</option>
                                        <option>Interview</option>
                                        <option>Selected</option>
                                        <option>Rejected</option>
                                    </select>
                                </div>

                                <div className="form-field">
                                    <label>Job Link</label>

                                    <input
                                        type="url"
                                        name="job_link"
                                        value={formData.job_link}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="form-field full-width">
                                    <label>Notes</label>

                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="Add notes about your application..."
                                        rows="3"
                                    />
                                </div>

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                >
                                    {editingId
                                        ? "Save Changes"
                                        : "Add Internship"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Dashboard;
