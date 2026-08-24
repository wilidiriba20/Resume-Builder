import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ResumePrieview from "../components/ResumePrieview";
import Loader from "../components/Loader";
import { ArrowBigLeftIcon } from "lucide-react";
import api from "../configs/api";

function Prieview() {
  const { resumeId } = useParams();

  const [isLoading, setIsLoading] = useState(true);
  const [resumeData, setResumeData] = useState(null);

  const loadResume = async () => {
    try {
      console.log("Loading public resume:", resumeId);

      const { data } = await api.get(
        `/api/resumes/get/${resumeId}/public`
      );

      console.log("Public resume response:", data);

      setResumeData(data.resume);
    } catch (error) {
      console.error(
        "PUBLIC RESUME ERROR:",
        error.response?.data || error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (resumeId) {
      loadResume();
    }
  }, [resumeId]);

  if (isLoading) {
    return <Loader />;
  }

  if (!resumeData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-center text-6xl text-slate-400 font-medium">
          Resume not found
        </p>

        <a
          href="/"
          className="mt-6 bg-green-500 hover:bg-green-600
                     text-white rounded-full px-6 h-9 m-1
                     ring-offset-1 ring-1 ring-green-400
                     flex items-center transition-colors"
        >
          <ArrowBigLeftIcon className="mr-2 size-4" />

          Go to home page
        </a>
      </div>
    );
  }

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-3xl mx-auto py-10">
        <ResumePrieview
          data={resumeData}
          template={resumeData.template}
          accentColor={resumeData.accent_color}
          classes="py-4 bg-white"
        />
      </div>
    </div>
  );
}

export default Prieview;