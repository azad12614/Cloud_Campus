import { Fragment, useEffect, useState } from "react";
import { SiGoogleclassroom } from "react-icons/si";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import Section from "../../components/Section";
import { API_URL } from "../../config.js";
import "./Class.css";

<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
/>;

function Class() {
  const [Sections, setSections] = useState([]);
  const [activeTab, setActiveTab] = useState("1");
  const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

  useEffect(() => {
    fetch(`${API_URL}/all-sections`)
      .then((res) => res.json())
      .then((data) => setSections(data));
  }, []);

  function single(section) {
    return (
      <Fragment key={section?._id}>
        <a key={section?._id} href={section?.image} target="_blank" rel="noreferrer">
          <li key={section?._id}>
            <div className="icon">
              <SiGoogleclassroom />
            </div>
            <div className="title">{section?.name}</div>
          </li>
        </a>
      </Fragment>
    );
  }

  const Semester = (semester) => (
    <>
      <div className="List">
        <ol>
          {Sections.map((section) =>
            section?.name[0] === semester ? single(section) : null
          )}
        </ol>
      </div>
    </>
  );

  return (
    <>
      <div className="Class pages">
        <Navbar></Navbar>
        <Section text={"Class Schedule"}></Section>
        <h2>Select Semester</h2>

        <div className="tab-wrapper">
          <div className="courses-tabs">
            {semesters.map((semester) => (
              <button
                key={semester}
                onClick={() => setActiveTab(semester)}
                className={`tabLabel ${activeTab === semester ? "active" : ""}`}
              >
                {semester}
              </button>
            ))}
          </div>

          <div className="tab-content">{Semester(activeTab)}</div>
        </div>

        <Footer></Footer>
      </div>
    </>
  );
}

export default Class;
