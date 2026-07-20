import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MessageSquare, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import * as usersApi from "../api/users.api";
import * as messagesApi from "../api/messages.api";
import EditSectionButton from "../components/profile/EditSectionButton";
import ProfileIntroModal from "../components/profile/ProfileIntroModal";
import AboutEditModal from "../components/profile/AboutEditModal";
import ExperienceFormModal from "../components/profile/ExperienceFormModal";
import EducationFormModal from "../components/profile/EducationFormModal";

export default function ProfilePage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, loadUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messaging, setMessaging] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [savingSkills, setSavingSkills] = useState(false);

  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [experienceModalOpen, setExperienceModalOpen] = useState(false);
  const [educationModalOpen, setEducationModalOpen] = useState(false);
  const [editingExperienceIndex, setEditingExperienceIndex] = useState(null);
  const [editingEducationIndex, setEditingEducationIndex] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await usersApi.getUser(userId);
        setUser(res.data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  const isOwnProfile = currentUser?.id === userId;

  const saveProfile = async (partial) => {
    const res = await usersApi.updateUser(userId, partial);
    setUser(res.data.user);
    if (isOwnProfile) {
      await loadUser();
    }
    return res.data.user;
  };

  const handleMessage = async () => {
    setMessaging(true);
    try {
      const res = await messagesApi.createConversation(userId);
      navigate(`/messaging?conversation=${res.data.conversation.id}`);
    } catch (err) {
      setError(err.message || "Could not start conversation");
    } finally {
      setMessaging(false);
    }
  };

  const handleSaveIntro = (form) => saveProfile(form);
  const handleSaveAbout = (about) => saveProfile({ about });

  const handleSaveExperience = async (entry) => {
    const experience = [...(user.experience || [])];
    if (editingExperienceIndex !== null) {
      experience[editingExperienceIndex] = entry;
    } else {
      experience.push(entry);
    }
    await saveProfile({ experience });
    setEditingExperienceIndex(null);
  };

  const handleDeleteExperience = async (index) => {
    const experience = (user.experience || []).filter((_, i) => i !== index);
    await saveProfile({ experience });
  };

  const handleSaveEducation = async (entry) => {
    const education = [...(user.education || [])];
    if (editingEducationIndex !== null) {
      education[editingEducationIndex] = entry;
    } else {
      education.push(entry);
    }
    await saveProfile({ education });
    setEditingEducationIndex(null);
  };

  const handleDeleteEducation = async (index) => {
    const education = (user.education || []).filter((_, i) => i !== index);
    await saveProfile({ education });
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    const skill = skillInput.trim();
    if (!skill) return;

    const skills = user.skills || [];
    if (skills.includes(skill)) {
      setSkillInput("");
      return;
    }

    setSavingSkills(true);
    setError("");
    try {
      await saveProfile({ skills: [...skills, skill] });
      setSkillInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingSkills(false);
    }
  };

  const handleRemoveSkill = async (skill) => {
    const skills = (user.skills || []).filter((s) => s !== skill);
    await saveProfile({ skills });
  };

  const openAddExperience = () => {
    setEditingExperienceIndex(null);
    setExperienceModalOpen(true);
  };

  const openEditExperience = (index) => {
    setEditingExperienceIndex(index);
    setExperienceModalOpen(true);
  };

  const openAddEducation = () => {
    setEditingEducationIndex(null);
    setEducationModalOpen(true);
  };

  const openEditEducation = (index) => {
    setEditingEducationIndex(index);
    setEducationModalOpen(true);
  };

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading profile...</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <h2 className="text-xl font-semibold">Profile not found</h2>
        <p className="text-linkedin-muted mt-2">{error || "The user you are looking for does not exist."}</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
        <div className="space-y-3 min-w-0">
          <div className="bg-cream-card rounded-xl border border-linkedin-border overflow-hidden shadow-lg shadow-black/20">
            <div className="relative">
              <div
                className="h-36 sm:h-48 md:h-56 bg-cover bg-center bg-cream-highlight"
                style={
                  user.coverPhoto
                    ? { backgroundImage: `url(${user.coverPhoto})` }
                    : undefined
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cream-card via-transparent to-transparent" />
            </div>
            <div className="px-4 sm:px-6 pb-6">
              <img
                src={user.avatar || "https://ui-avatars.com/api/?name=User&background=0A66C2&color=fff"}
                alt={user.name}
                className="w-24 h-24 sm:w-36 sm:h-36 rounded-full border-4 border-cream-card object-cover -mt-12 sm:-mt-20 relative z-10 ring-2 ring-linkedin-blue/20"
              />
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mt-3">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-semibold break-words">
                    {user.username ? `@${user.username}` : user.name}
                  </h1>
                  {user.username && user.name && (
                    <p className="text-sm text-linkedin-muted mt-0.5">{user.name}</p>
                  )}
                  <p className="text-sm text-linkedin-text mt-1">{user.headline || "—"}</p>
                  <p className="text-sm text-linkedin-muted mt-1">{user.location || "—"}</p>
                  <p className="text-sm text-linkedin-blue font-semibold mt-1">
                    {user.connections} connections
                  </p>
                </div>
                {isOwnProfile && (
                  <div className="shrink-0">
                    <EditSectionButton
                      onClick={() => setIntroModalOpen(true)}
                      label="Edit intro"
                    />
                  </div>
                )}
              </div>
              {!isOwnProfile && (
                <button
                  type="button"
                  onClick={handleMessage}
                  disabled={messaging}
                  className="mt-4 flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 min-h-[44px] bg-linkedin-blue text-white rounded-lg text-sm font-semibold hover:bg-linkedin-blue-dark disabled:opacity-50 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  {messaging ? "Opening..." : "Message"}
                </button>
              )}
            </div>
          </div>

          <section className="bg-cream-card rounded-xl border border-linkedin-border p-4 sm:p-6 shadow-lg shadow-black/20">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">About</h2>
              {isOwnProfile && (
                <EditSectionButton onClick={() => setAboutModalOpen(true)} />
              )}
            </div>
            {user.about ? (
              <p className="text-sm text-linkedin-text leading-relaxed">{user.about}</p>
            ) : (
              <p className="text-sm text-linkedin-muted">
                {isOwnProfile
                  ? "Add an about section to tell others about yourself."
                  : "No about section yet."}
              </p>
            )}
          </section>

          <section className="bg-cream-card rounded-xl border border-linkedin-border p-6 shadow-lg shadow-black/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Experience</h2>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={openAddExperience}
                  className="flex items-center gap-1.5 text-sm text-linkedin-blue hover:underline"
                >
                  <Plus className="w-4 h-4" />
                  Add experience
                </button>
              )}
            </div>
            {user.experience?.length > 0 ? (
              <div className="space-y-6">
                {user.experience.map((exp, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="w-12 h-12 bg-cream-highlight rounded-lg flex items-center justify-center shrink-0">
                      <span className="text-lg font-bold text-linkedin-blue">
                        {exp.company?.charAt(0) || "?"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm">{exp.title}</h3>
                          <p className="text-sm text-linkedin-text">{exp.company}</p>
                          <p className="text-xs text-linkedin-muted mt-0.5">{exp.duration}</p>
                        </div>
                        {isOwnProfile && (
                          <div className="flex items-center gap-2 shrink-0">
                            <EditSectionButton onClick={() => openEditExperience(index)} />
                            <button
                              type="button"
                              onClick={() => handleDeleteExperience(index)}
                              className="text-linkedin-muted hover:text-red-400 p-1"
                              aria-label="Delete experience"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      {exp.description && (
                        <p className="text-sm text-linkedin-text mt-2">{exp.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-linkedin-muted">No experience added yet.</p>
            )}
          </section>

          <section className="bg-cream-card rounded-xl border border-linkedin-border p-6 shadow-lg shadow-black/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Education</h2>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={openAddEducation}
                  className="flex items-center gap-1.5 text-sm text-linkedin-blue hover:underline"
                >
                  <Plus className="w-4 h-4" />
                  Add education
                </button>
              )}
            </div>
            {user.education?.length > 0 ? (
              <div className="space-y-4">
                {user.education.map((edu, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="w-12 h-12 bg-cream-highlight rounded-lg flex items-center justify-center shrink-0">
                      <span className="text-lg font-bold text-linkedin-blue">
                        {edu.school?.charAt(0) || "?"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm">{edu.school}</h3>
                          <p className="text-sm text-linkedin-text">{edu.degree}</p>
                          <p className="text-xs text-linkedin-muted mt-0.5">{edu.years}</p>
                        </div>
                        {isOwnProfile && (
                          <div className="flex gap-2 shrink-0">
                            <EditSectionButton onClick={() => openEditEducation(index)} />
                            <button
                              type="button"
                              onClick={() => handleDeleteEducation(index)}
                              className="text-linkedin-muted hover:text-red-400 p-1"
                              aria-label="Delete education"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-linkedin-muted">No education added yet.</p>
            )}
          </section>

          <section className="bg-cream-card rounded-xl border border-linkedin-border p-6 shadow-lg shadow-black/20">
            <h2 className="text-lg font-semibold mb-4">Skills</h2>
            {isOwnProfile && (
              <form onSubmit={handleAddSkill} className="flex gap-2 mb-4">
                <input
                  placeholder="Add a skill"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="input-field flex-1"
                />
                <button
                  type="submit"
                  disabled={savingSkills || !skillInput.trim()}
                  className="btn-primary px-4 disabled:opacity-50"
                >
                  Add
                </button>
              </form>
            )}
            {user.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream-highlight text-sm text-linkedin-text rounded-full border border-linkedin-border/50"
                  >
                    {skill}
                    {isOwnProfile && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-linkedin-muted hover:text-red-400"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-linkedin-muted">No skills added yet.</p>
            )}
          </section>
        </div>

        <aside className="hidden lg:block space-y-2">
          <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 sticky top-[76px] shadow-lg shadow-black/20">
            <h3 className="font-semibold text-sm mb-2">Profile language</h3>
            <p className="text-sm text-linkedin-muted">English</p>
            <hr className="my-3 border-linkedin-border" />
            <h3 className="font-semibold text-sm mb-2">Public profile</h3>
            <p className="text-sm text-linkedin-blue hover:underline cursor-pointer">
              www.linkedin.com/in/{user.username || user.name.toLowerCase().replace(/\s/g, "-")}
            </p>
          </div>
        </aside>
      </div>

      {isOwnProfile && (
        <>
          <ProfileIntroModal
            open={introModalOpen}
            onClose={() => setIntroModalOpen(false)}
            user={user}
            onSave={handleSaveIntro}
          />
          <AboutEditModal
            open={aboutModalOpen}
            onClose={() => setAboutModalOpen(false)}
            about={user.about}
            onSave={handleSaveAbout}
          />
          <ExperienceFormModal
            open={experienceModalOpen}
            onClose={() => {
              setExperienceModalOpen(false);
              setEditingExperienceIndex(null);
            }}
            experience={
              editingExperienceIndex !== null
                ? user.experience[editingExperienceIndex]
                : null
            }
            onSave={handleSaveExperience}
          />
          <EducationFormModal
            open={educationModalOpen}
            onClose={() => {
              setEducationModalOpen(false);
              setEditingEducationIndex(null);
            }}
            education={
              editingEducationIndex !== null
                ? user.education[editingEducationIndex]
                : null
            }
            onSave={handleSaveEducation}
          />
        </>
      )}
    </div>
  );
}
