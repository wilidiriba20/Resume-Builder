import {
  PlusIcon,
  UploadCloudIcon,
  FilePenLineIcon,
  TrashIcon,
  PencilIcon,
  XIcon,
  LoaderCircleIcon,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { dummyResumeData } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import api from "../configs/api";
import pdfToText from 'react-pdftotext'

function Dashboard() {

  const { user, token } = useSelector(state => state.auth)

  const colors = ["#9333ea", "#d97706", "#dc2626", "#0284c7", "#16a34a"];

  const [allResumes, setAllResumes] = useState([]);
  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [title, setTitle] = useState("");
  const [resume, setResume] = useState(null);
  const [editResumeId, setEditResumeId] = useState("");
  const [deleteResumeId, setDeleteResumeId] = useState("");
  const [isLoading, setIsLoading] = useState(false) // Track resume to delete

  const navigate = useNavigate();

  const loadAllResumes = async () => {
    try {
      const { data } = await api.get("/api/users/resumes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("RESUME API RESPONSE:", data);
      console.log("RESUMES:", data.resumes);

      setAllResumes(data.resumes || []);
    } catch (error) {
      console.log("LOAD RESUMES ERROR:", error.response?.data || error);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const createResume = async (event) => {
    try {
      event.preventDefault()
      const { data } = await api.post(
        "/api/resumes/create",
        { title },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setAllResumes([...allResumes, data.resume])
      setTitle('')
      setShowCreateResume(false)
      navigate(`/app/builder/${data.resume._id}`)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)

    }
  };

  const uploadResume = async (event) => {
    event.preventDefault();
    setIsLoading(true)
    try {
      const resumeText = await pdfToText(resume)
      const { data } = await api.post(
        "/api/ai/upload-resume",
        { title, resumeText },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setTitle('')
      setResume(null)
      setShowUploadResume(false)
      navigate(`/app/builder/${data.resumeId}`)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)

    }
    setIsLoading(false)
  };

  const handleUpdateResume = async (event) => {
    try {
      event.preventDefault();
      const { data } = await api.put(
        `/api/resumes/update/`, { resumeId: editResumeId, resumeData: { title } },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setAllResumes(allResumes.map(resume => resume._id === editResumeId ? { ...resume, title } : resume))
      setTitle('')
      setEditResumeId('')
      toast.success(data.message)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)

    }
    
};

const handleDeleteResume = async () => {
  try {
    const { data } = await api.delete(
      `/api/resumes/delete/${deleteResumeId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setAllResumes((prev) =>
      prev.filter((resume) => resume._id !== deleteResumeId)
    );

    setDeleteResumeId("");

    toast.success(data.message);
  } catch (error) {
    console.error("DELETE ERROR:", error.response?.data || error);

    toast.error(
      error?.response?.data?.message || error.message
    );
  }
};
useEffect(() => {
  loadAllResumes();
}, []);

return (
  <div>
    <div className="max-w-7xl mx-auto px-4 py-8">
      <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent sm:hidden">
        Welcome, Joe Doe
      </p>

      <div className="flex gap-4">
        <button
          onClick={() => setShowCreateResume(true)}
          className="w-full sm:max-w-36 h-48 bg-white flex flex-col items-center justify-center rounded-lg gap-2 border border-dashed border-slate-300 text-slate-600 hover:border-red-500 hover:shadow-lg transition-all duration-300 group"
        >
          <PlusIcon className="size-11 p-2.5 rounded-full bg-gradient-to-br from-red-300 to-red-500 text-white" />
          <p className="text-sm group-hover:text-red-600">Create Resume</p>
        </button>

        <button
          onClick={() => setShowUploadResume(true)}
          className="w-full sm:max-w-36 h-48 bg-white flex flex-col items-center justify-center rounded-lg gap-2 border border-dashed border-slate-300 text-slate-600 hover:border-red-500 hover:shadow-lg transition-all duration-300 group"
        >
          <UploadCloudIcon className="size-11 p-2.5 rounded-full bg-gradient-to-br from-red-300 to-red-500 text-white" />
          <p className="text-sm group-hover:text-red-600">Upload Existing</p>
        </button>
      </div>

      <hr className="border-slate-300 my-6 sm:w-[305px]" />

      {/* Resume Cards Grid */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4">
        {(allResumes || []).map((resumeItem, index) => {
          const baseColor = colors[index % colors.length];
          const currentId = resumeItem._id || resumeItem.id || `res_${index}`;
          const currentTitle =
            resumeItem.title || resumeItem.name || "Untitled Resume";

          return (
            <div
              key={currentId}
              onClick={() => navigate(`/app/builder/${currentId}`)}
              className="relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow-lg transition-all duration-300 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${baseColor}10, ${baseColor}40)`,
                borderColor: `${baseColor}40`,
              }}
            >
              <FilePenLineIcon
                className="size-7"
                style={{ color: baseColor }}
              />

              <p
                className="text-sm text-center px-2"
                style={{ color: baseColor }}
              >
                {currentTitle}
              </p>

              <p
                className="absolute bottom-1 text-[11px] text-center px-2"
                style={{ color: `${baseColor}90` }}
              >
                Updated on{" "}
                {resumeItem.updatedAt
                  ? new Date(resumeItem.updatedAt).toLocaleDateString()
                  : "N/A"}
              </p>

              <div className="absolute top-1 right-1 hidden group-hover:flex items-center gap-1">
                <TrashIcon
                  className="size-7 p-1.5 rounded hover:bg-white/50 text-slate-600 hover:text-red-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteResumeId(currentId);
                  }}
                />

                <PencilIcon
                  className="size-7 p-1.5 rounded hover:bg-white/50 text-slate-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditResumeId(currentId);
                    setTitle(currentTitle);
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Create Resume Modal */}
    {showCreateResume && (
      <form
        onSubmit={createResume}
        onClick={() => setShowCreateResume(false)}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white rounded-lg p-8 w-full max-w-sm"
        >
          <h2 className="text-xl font-semibold mb-4">Create a Resume</h2>

          <input
            type="text"
            placeholder="Enter resume title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-4 py-2 mb-4 focus:ring-1 focus:ring-red-600 focus:border-red-600"
            required
          />

          <button className="w-full py-2 bg-red-600 text-white rounded hover:bg-red-700">
            Create Resume
          </button>

          <XIcon
            className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-slate-600"
            onClick={() => {
              setShowCreateResume(false);
              setTitle("");
            }}
          />
        </div>
      </form>
    )}

    {/* Upload Resume Modal */}
    {showUploadResume && (
      <form
        onSubmit={uploadResume}
        onClick={() => setShowUploadResume(false)}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white rounded-lg p-8 w-full max-w-sm"
        >
          <h2 className="text-xl font-semibold mb-4">Upload Resume</h2>

          <input
            type="text"
            placeholder="Enter resume title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-4 py-2 mb-4 focus:ring-1 focus:ring-red-600 focus:border-red-600"
            required
          />

          <div>
            <label
              htmlFor="resume-input"
              className="block text-sm text-slate-700"
            >
              Select Resume File
            </label>

            <label
              htmlFor="resume-input"
              className="flex flex-col items-center justify-center gap-2 border border-dashed border-slate-400 rounded-md p-6 my-4 cursor-pointer text-slate-500 hover:border-green-500 hover:text-green-700 transition-colors"
            >
              <UploadCloudIcon className="size-8" />

              <span>{resume ? resume.name : "Click to choose a PDF"}</span>

              <input
                id="resume-input"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setResume(e.target.files[0])}
                required
              />
            </label>
          </div>

          <button disabled={isLoading} className="w-full py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center justify-center gap-2">
            {isLoading && <LoaderCircleIcon className="animate-spin size-4 text-white" />}
            {isLoading ? 'Uploading...' : 'Upoad Resume'}
          </button>

          <XIcon
            className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-slate-600"
            onClick={() => {
              setShowUploadResume(false);
              setTitle("");
              setResume(null);
            }}
          />
        </div>
      </form>
    )}

    {/* Edit Resume Modal */}
    {editResumeId && (
      <form
        onSubmit={handleUpdateResume}
        onClick={() => {
          setEditResumeId("");
          setTitle("");
        }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white rounded-lg p-8 w-full max-w-sm"
        >
          <h2 className="text-xl font-semibold mb-4">Edit Resume Title</h2>

          <input
            type="text"
            placeholder="Enter resume title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-4 py-2 mb-4 focus:ring-1 focus:ring-red-600 focus:border-red-600"
            required
          />

          <button className="w-full py-2 bg-red-600 text-white rounded hover:bg-red-700">
            Update
          </button>

          <XIcon
            className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-slate-600"
            onClick={() => {
              setEditResumeId("");
              setTitle("");
            }}
          />
        </div>
      </form>
    )}

    {/* Delete Resume Confirmation Modal */}
    {deleteResumeId && (
      <div
        onClick={() => setDeleteResumeId("")}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white rounded-lg p-6 w-full max-w-sm text-center"
        >
          <h2 className="text-xl font-semibold mb-2 text-slate-800">
            Delete Resume?
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Are you sure you want to delete this resume? This action cannot be
            undone.
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDeleteResumeId("")}
              className="w-full py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteResume}
              className="w-full py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>

          <XIcon
            className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-slate-600"
            onClick={() => setDeleteResumeId("")}
          />
        </div>
      </div>
    )}
  </div>
);
}

export default Dashboard;
