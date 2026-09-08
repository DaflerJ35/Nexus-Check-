import React, { useState, useMemo } from 'react';
import { Candidate, CandidateStage, JobRequisition } from '../types';

interface HiringAtsScreenProps {
  candidates: Candidate[];
  jobRequisitions: JobRequisition[];
  onAddCandidate: (candidate: Omit<Candidate, 'id'>) => void;
  onUpdateCandidateStage: (id: string, stage: CandidateStage) => void;
  onAddJobRequisition: (job: Omit<JobRequisition, 'id'>) => void;
  onTransferToOnboarding?: (candidate: Candidate) => void;
}

const STAGES: { key: CandidateStage; label: string; color: string }[] = [
  { key: 'Sourced', label: 'Sourced', color: 'bg-slate-100 text-slate-700' },
  { key: 'Applied', label: 'Applied (New)', color: 'bg-blue-100 text-blue-700' },
  { key: 'Screening', label: 'Screening', color: 'bg-purple-100 text-purple-700' },
  { key: 'Interview', label: 'Interviewing', color: 'bg-amber-100 text-amber-700' },
  { key: 'Offer', label: 'Offer Stage', color: 'bg-teal-100 text-teal-700' },
  { key: 'Hired', label: 'Hired', color: 'bg-emerald-100 text-emerald-700' },
];

export const HiringAtsScreen: React.FC<HiringAtsScreenProps> = ({
  candidates,
  jobRequisitions,
  onAddCandidate,
  onUpdateCandidateStage,
  onAddJobRequisition,
  onTransferToOnboarding,
}) => {
  const [viewMode, setViewMode] = useState<'pipeline' | 'table' | 'requisitions'>('pipeline');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  
  // Selected candidate drawer/modal
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  
  // Modals
  const [isAddCandidateOpen, setIsAddCandidateOpen] = useState(false);
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Candidate Form State
  const [newCandidateData, setNewCandidateData] = useState<Partial<Candidate>>({
    name: '',
    email: '',
    phone: '',
    roleApplied: jobRequisitions[0]?.title || 'Senior Distributed Systems Architect',
    department: 'Engineering',
    stage: 'Applied',
    source: 'LinkedIn',
    rating: 4,
    appliedDate: new Date().toISOString().split('T')[0],
    expectedSalary: '$160,000',
    location: 'San Francisco, CA / Remote',
    resumeSummary: '',
  });

  // New Job Requisition Form State
  const [newJobData, setNewJobData] = useState<Partial<JobRequisition>>({
    title: '',
    department: 'Engineering',
    location: 'San Francisco, CA / Remote',
    type: 'Full-Time',
    salaryRange: '$150,000 - $180,000',
    openPositions: 1,
    hiringManager: 'Elena Rostova',
    status: 'Active',
    urgent: false,
  });

  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      const matchSearch = 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.roleApplied.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDept = selectedDepartment === 'All' || c.department === selectedDepartment;
      return matchSearch && matchDept;
    });
  }, [candidates, searchTerm, selectedDepartment]);

  const handleCreateCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandidateData.name?.trim() || !newCandidateData.email?.trim()) {
      alert('Please provide candidate name and email.');
      return;
    }

    onAddCandidate({
      name: newCandidateData.name.trim(),
      email: newCandidateData.email.trim(),
      phone: newCandidateData.phone || '(415) 555-0100',
      roleApplied: newCandidateData.roleApplied || 'Senior Engineer',
      department: newCandidateData.department || 'Engineering',
      stage: (newCandidateData.stage as CandidateStage) || 'Applied',
      source: (newCandidateData.source as any) || 'LinkedIn',
      rating: Number(newCandidateData.rating) || 4,
      appliedDate: newCandidateData.appliedDate || new Date().toISOString().split('T')[0],
      expectedSalary: newCandidateData.expectedSalary || '$160,000',
      location: newCandidateData.location || 'Remote',
      resumeSummary: newCandidateData.resumeSummary || 'Standard application submission received.',
      notes: ['Candidate profile created in ATS system.'],
    });

    setIsAddCandidateOpen(false);
    setToastMsg(`Applicant ${newCandidateData.name} added to pipeline.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobData.title?.trim()) {
      alert('Please enter a job title.');
      return;
    }

    onAddJobRequisition({
      title: newJobData.title.trim(),
      department: newJobData.department || 'Engineering',
      location: newJobData.location || 'Remote',
      type: (newJobData.type as any) || 'Full-Time',
      salaryRange: newJobData.salaryRange || '$140,000 - $170,000',
      status: (newJobData.status as any) || 'Active',
      openPositions: Number(newJobData.openPositions) || 1,
      applicantsCount: 0,
      hiringManager: newJobData.hiringManager || 'Elena Rostova',
      postedDate: new Date().toISOString().split('T')[0],
      urgent: Boolean(newJobData.urgent),
    });

    setIsAddJobOpen(false);
    setToastMsg(`Job requisition "${newJobData.title}" published.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const activeRequisitionsCount = jobRequisitions.filter(j => j.status === 'Active').length;
  const interviewingCount = candidates.filter(c => c.stage === 'Interview' || c.stage === 'Screening').length;
  const offersCount = candidates.filter(c => c.stage === 'Offer').length;

  return (
    <div className="space-y-space-lg">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-space-sm bg-secondary text-on-secondary px-space-lg py-space-md rounded-xl shadow-lg animate-fadeIn border border-secondary-container">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span className="font-title-sm text-title-sm font-medium">{toastMsg}</span>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-xs text-secondary font-label-md text-label-md uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[16px]">person_search</span>
            <span>Talent Acquisition & Recruiting</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Hiring & ATS Pipeline
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Requisition lifecycle management, candidate stage progression, structured interview scorecards, and seamless offer handoff.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            onClick={() => setIsAddJobOpen(true)}
            className="flex items-center gap-space-xs px-space-md py-2.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl font-title-sm text-title-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">post_add</span>
            <span>+ Post Requisition</span>
          </button>

          <button
            onClick={() => setIsAddCandidateOpen(true)}
            className="flex items-center gap-space-xs px-space-lg py-2.5 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-xl font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            <span className="font-semibold">+ Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Recruiting Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Open Requisitions</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">work</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {activeRequisitionsCount}
          </div>
          <div className="font-body-sm text-body-sm text-secondary mt-1">
            Across {new Set(jobRequisitions.map(j => j.department)).size} departments
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Active Pipeline</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">groups_3</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {candidates.length}
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {interviewingCount} currently interviewing
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Offers Extended</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">verified</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {offersCount}
          </div>
          <div className="font-body-sm text-body-sm text-secondary mt-1">
            94% historical accept rate
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Average Time to Hire</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">speed</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            18.4 Days
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            4.2 days faster than industry benchmark
          </div>
        </div>
      </div>

      {/* Controls / View Bar */}
      <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-space-md">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          <button
            onClick={() => setViewMode('pipeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'pipeline'
                ? 'bg-surface-container-lowest text-on-surface shadow-2xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">view_kanban</span>
            <span>Pipeline Board</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'table'
                ? 'bg-surface-container-lowest text-on-surface shadow-2xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">table_rows</span>
            <span>All Candidates ({candidates.length})</span>
          </button>
          <button
            onClick={() => setViewMode('requisitions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'requisitions'
                ? 'bg-surface-container-lowest text-on-surface shadow-2xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">work</span>
            <span>Open Requisitions ({jobRequisitions.length})</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-space-sm w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-2 text-on-surface-variant text-[16px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search candidate, role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-surface rounded-lg border border-surface-container text-xs text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-secondary"
            />
          </div>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="bg-surface border border-surface-container rounded-lg px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product & Design">Product & Design</option>
            <option value="Sales & Growth">Sales & Growth</option>
            <option value="Finance">Finance</option>
          </select>
        </div>
      </div>

      {/* Main View Mode Content */}
      {viewMode === 'pipeline' && (
        /* Kanban Pipeline Board */
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 min-h-[550px] overflow-x-auto pb-4">
          {STAGES.map(stage => {
            const stageCandidates = filteredCandidates.filter(c => c.stage === stage.key);
            return (
              <div 
                key={stage.key}
                className="bg-surface-container-lowest/80 border border-surface-container-low rounded-2xl p-3 flex flex-col min-w-[240px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-container-low">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-on-surface">{stage.label}</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-surface-container text-on-surface-variant">
                      {stageCandidates.length}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setNewCandidateData(prev => ({ ...prev, stage: stage.key }));
                      setIsAddCandidateOpen(true);
                    }}
                    className="text-on-surface-variant hover:text-secondary p-1 cursor-pointer rounded"
                    title={`Add candidate to ${stage.label}`}
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                  </button>
                </div>

                {/* Candidate Cards Column */}
                <div className="flex-1 space-y-2.5 overflow-y-auto">
                  {stageCandidates.length === 0 ? (
                    <div className="h-24 border border-dashed border-surface-container rounded-xl flex items-center justify-center text-[11px] text-on-surface-variant/60">
                      No candidates
                    </div>
                  ) : (
                    stageCandidates.map(candidate => (
                      <div
                        key={candidate.id}
                        onClick={() => setSelectedCandidate(candidate)}
                        className="bg-surface border border-surface-container rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-secondary transition-all cursor-pointer space-y-2 group"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-bold text-xs text-on-surface group-hover:text-secondary transition-colors">
                            {candidate.name}
                          </h4>
                          <span className="flex items-center text-amber-500 text-[11px] font-bold">
                            ★ {candidate.rating}
                          </span>
                        </div>

                        <p className="text-[11px] text-on-surface-variant line-clamp-1">
                          {candidate.roleApplied}
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-on-surface-variant pt-1 border-t border-surface-container-low">
                          <span className="bg-surface-container px-1.5 py-0.5 rounded">
                            {candidate.source}
                          </span>
                          <span>{candidate.expectedSalary}</span>
                        </div>

                        {/* Quick Action Progression */}
                        <div 
                          className="pt-1 flex items-center justify-between gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={candidate.stage}
                            onChange={(e) => onUpdateCandidateStage(candidate.id, e.target.value as CandidateStage)}
                            className="text-[10px] bg-surface-container-lowest border border-surface-container rounded px-1.5 py-0.5 text-on-surface cursor-pointer focus:outline-none"
                          >
                            {STAGES.map(s => (
                              <option key={s.key} value={s.key}>{s.label}</option>
                            ))}
                          </select>

                          {candidate.stage === 'Offer' && onTransferToOnboarding && (
                            <button
                              onClick={() => onTransferToOnboarding(candidate)}
                              className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
                              title="Hire and begin W-2 Onboarding"
                            >
                              Hire →
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'table' && (
        /* Table View of Candidates */
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-surface-container-low bg-surface-container-low/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Applied Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Current Stage</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Applied Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {filteredCandidates.map(candidate => (
                <tr key={candidate.id} className="hover:bg-surface transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-on-surface text-sm">{candidate.name}</div>
                    <div className="text-xs text-on-surface-variant">{candidate.email} • {candidate.location}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-on-surface">{candidate.roleApplied}</td>
                  <td className="py-3 px-4 text-xs text-on-surface-variant">{candidate.department}</td>
                  <td className="py-3 px-4">
                    <select
                      value={candidate.stage}
                      onChange={(e) => onUpdateCandidateStage(candidate.id, e.target.value as CandidateStage)}
                      className="text-xs bg-surface border border-surface-container rounded-lg px-2 py-1 text-on-surface cursor-pointer focus:outline-none"
                    >
                      {STAGES.map(s => (
                        <option key={s.key} value={s.key}>{s.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center text-amber-500 font-bold text-xs">
                      {'★'.repeat(candidate.rating)}
                      <span className="text-on-surface-variant font-normal ml-1">({candidate.rating}/5)</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-on-surface-variant">{candidate.appliedDate}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedCandidate(candidate)}
                      className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high rounded-lg text-xs font-semibold text-on-surface transition-colors cursor-pointer"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'requisitions' && (
        /* Requisitions View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {jobRequisitions.map(job => (
            <div
              key={job.id}
              className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                    {job.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {job.urgent && (
                      <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        URGENT
                      </span>
                    )}
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      job.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                </div>

                <h3 className="font-title-md text-title-md font-bold text-on-surface mt-2">
                  {job.title}
                </h3>
                <p className="text-xs text-secondary font-medium mt-0.5">{job.department} • {job.type}</p>

                <div className="mt-4 space-y-2 text-xs text-on-surface-variant pt-3 border-t border-surface-container-low">
                  <div className="flex justify-between">
                    <span>Target Range:</span>
                    <span className="font-mono font-semibold text-on-surface">{job.salaryRange}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location:</span>
                    <span className="text-on-surface">{job.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hiring Manager:</span>
                    <span className="text-on-surface">{job.hiringManager}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Open Headcount:</span>
                    <span className="font-bold text-on-surface">{job.openPositions} seats</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-surface-container-low flex items-center justify-between">
                <span className="text-xs text-on-surface-variant font-medium">
                  {candidates.filter(c => c.roleApplied === job.title).length} Candidates in pipeline
                </span>

                <button
                  onClick={() => {
                    setNewCandidateData(prev => ({ ...prev, roleApplied: job.title, department: job.department }));
                    setIsAddCandidateOpen(true);
                  }}
                  className="px-3 py-1.5 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  + Add Applicant
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Review Drawer / Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-2xl rounded-2xl shadow-2xl border border-surface-container flex flex-col max-h-[90vh] overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <div>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  {selectedCandidate.name}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Applying for {selectedCandidate.roleApplied} • {selectedCandidate.department}
                </p>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="p-space-lg space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 bg-surface p-3.5 rounded-xl border border-surface-container text-xs">
                <div>
                  <span className="text-on-surface-variant block">Email:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidate.email}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">Phone:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidate.phone}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">Location:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidate.location}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">Expected Compensation:</span>
                  <span className="font-mono font-bold text-on-surface">{selectedCandidate.expectedSalary}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  Candidate Experience Summary
                </h4>
                <p className="text-xs text-on-surface bg-surface-container-low p-3 rounded-xl border border-surface-container-low leading-relaxed">
                  {selectedCandidate.resumeSummary || 'Standard application submission received via careers portal.'}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  Interview Evaluation & Notes
                </h4>
                <div className="space-y-2">
                  {selectedCandidate.notes?.map((note, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs bg-surface p-2.5 rounded-lg border border-surface-container">
                      <span className="material-symbols-outlined text-secondary text-[16px] mt-0.5">check_circle</span>
                      <span className="text-on-surface">{note}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Update Candidate Stage
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {STAGES.map(s => (
                    <button
                      key={s.key}
                      onClick={() => {
                        onUpdateCandidateStage(selectedCandidate.id, s.key);
                        setSelectedCandidate({ ...selectedCandidate, stage: s.key });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        selectedCandidate.stage === s.key
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-space-md border-t border-surface-container-low bg-surface flex items-center justify-between">
              <span className="text-xs text-on-surface-variant">
                Candidate ID: <span className="font-mono font-semibold">{selectedCandidate.id}</span>
              </span>

              <div className="flex items-center gap-2">
                {onTransferToOnboarding && (
                  <button
                    onClick={() => {
                      onTransferToOnboarding(selectedCandidate);
                      setSelectedCandidate(null);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">assignment_ind</span>
                    <span>Hire & Transfer to Onboarding</span>
                  </button>
                )}

                <button
                  onClick={() => setSelectedCandidate(null)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Candidate */}
      {isAddCandidateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-xl rounded-2xl shadow-2xl border border-surface-container flex flex-col overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Add Candidate to Talent Pipeline
              </h3>
              <button
                onClick={() => setIsAddCandidateOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateCandidate} className="p-space-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Candidate Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maya Lin"
                    value={newCandidateData.name || ''}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="maya.lin@example.com"
                    value={newCandidateData.email || ''}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Job Requisition / Role
                  </label>
                  <select
                    value={newCandidateData.roleApplied || ''}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, roleApplied: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                  >
                    {jobRequisitions.map(j => (
                      <option key={j.id} value={j.title}>{j.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Initial Pipeline Stage
                  </label>
                  <select
                    value={newCandidateData.stage || 'Applied'}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, stage: e.target.value as CandidateStage })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                  >
                    {STAGES.map(s => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Expected Salary / Rate
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $170,000"
                    value={newCandidateData.expectedSalary || ''}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, expectedSalary: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Candidate Source
                  </label>
                  <select
                    value={newCandidateData.source || 'LinkedIn'}
                    onChange={(e) => setNewCandidateData({ ...newCandidateData, source: e.target.value as any })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Referral">Referral</option>
                    <option value="Careers Page">Careers Page</option>
                    <option value="Inbound">Inbound</option>
                    <option value="Recruiter">Recruiter</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Resume Summary / Background Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Key accomplishments, technology stack, years of experience..."
                  value={newCandidateData.resumeSummary || ''}
                  onChange={(e) => setNewCandidateData({ ...newCandidateData, resumeSummary: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="pt-3 border-t border-surface-container-low flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCandidateOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Save to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Job Requisition */}
      {isAddJobOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-xl rounded-2xl shadow-2xl border border-surface-container flex flex-col overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Post New Job Requisition
              </h3>
              <button
                onClick={() => setIsAddJobOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="p-space-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Position Title <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Machine Learning Infrastructure Engineer"
                    value={newJobData.title || ''}
                    onChange={(e) => setNewJobData({ ...newJobData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Department
                  </label>
                  <select
                    value={newJobData.department || 'Engineering'}
                    onChange={(e) => setNewJobData({ ...newJobData, department: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Product & Design">Product & Design</option>
                    <option value="Sales & Growth">Sales & Growth</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations & Legal">Operations & Legal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Location & Arrangement
                  </label>
                  <input
                    type="text"
                    placeholder="San Francisco, CA / Remote"
                    value={newJobData.location || ''}
                    onChange={(e) => setNewJobData({ ...newJobData, location: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Target Compensation Range
                  </label>
                  <input
                    type="text"
                    placeholder="$160,000 - $195,000"
                    value={newJobData.salaryRange || ''}
                    onChange={(e) => setNewJobData({ ...newJobData, salaryRange: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Open Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newJobData.openPositions || 1}
                    onChange={(e) => setNewJobData({ ...newJobData, openPositions: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-surface-container-low flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddJobOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Publish Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
