import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import CVCard from "@/components/cv/cv-card";
import type { CV } from "@shared/schema";

export default function Browse() {
  const [searchQuery, setSearchQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [activeSkillFilter, setActiveSkillFilter] = useState("");

  const { data: cvs, isLoading } = useQuery<CV[]>({
    queryKey: ["/api/cvs", searchQuery],
  });

  const filteredCvs = cvs?.filter(cv => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const fullName = `${cv.firstName} ${cv.lastName}`.toLowerCase();
      const skills = cv.skills?.join(' ').toLowerCase() || '';
      const title = cv.professionalTitle?.toLowerCase() || '';
      
      if (!fullName.includes(query) && !skills.includes(query) && !title.includes(query)) {
        return false;
      }
    }

    if (activeSkillFilter && !cv.skills?.some(skill => 
      skill.toLowerCase().includes(activeSkillFilter.toLowerCase())
    )) {
      return false;
    }

    return true;
  }) || [];

  const quickSkills = ["JavaScript", "React", "Python", "Node.js", "Project Management"];

  const handleSkillFilter = (skill: string) => {
    setActiveSkillFilter(activeSkillFilter === skill ? "" : skill);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Browse CVs</h2>
            <p className="text-muted-foreground">Search and filter through your CV database</p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              className="px-4 py-2 border border-border text-foreground rounded-md hover:bg-accent transition-colors"
              data-testid="button-export-results"
            >
              <i className="fas fa-download mr-2"></i>
              Export Results
            </button>
            <button 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              data-testid="button-advanced-filter"
            >
              <i className="fas fa-filter mr-2"></i>
              Advanced Filter
            </button>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Search and Filters */}
        <div className="bg-card rounded-lg border border-border p-6 mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
                <input 
                  type="text" 
                  placeholder="Search by name, skills, position..." 
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-md focus:ring-2 focus:ring-ring focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
            </div>
            <div>
              <select 
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-ring focus:border-transparent"
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
                data-testid="select-experience-filter"
              >
                <option value="">All Experience Levels</option>
                <option value="entry">Entry Level (0-2 years)</option>
                <option value="mid">Mid Level (3-5 years)</option>
                <option value="senior">Senior Level (6+ years)</option>
              </select>
            </div>
            <div>
              <select 
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-ring focus:border-transparent"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                data-testid="select-date-filter"
              >
                <option value="">Upload Date</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
            </div>
          </div>
          
          {/* Quick Skill Filters */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground mr-2">Quick filters:</span>
            {quickSkills.map(skill => (
              <button
                key={skill}
                onClick={() => handleSkillFilter(skill)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  activeSkillFilter === skill
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
                data-testid={`button-skill-filter-${skill.toLowerCase().replace(/\./g, '')}`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground" data-testid="text-results-summary">
            Showing {filteredCvs.length} of {cvs?.length || 0} CVs
          </p>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <select 
              className="px-3 py-1 border border-border rounded-md text-sm"
              data-testid="select-sort"
            >
              <option value="relevance">Relevance</option>
              <option value="date">Upload Date</option>
              <option value="name">Name</option>
              <option value="experience">Experience</option>
            </select>
          </div>
        </div>

        {/* CV Grid */}
        {filteredCvs.length === 0 ? (
          <div className="text-center py-12">
            <i className="fas fa-search text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold text-foreground mb-2">No CVs found</h3>
            <p className="text-muted-foreground">
              {searchQuery || activeSkillFilter 
                ? "Try adjusting your search criteria or filters"
                : "Upload some CVs to get started"
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCvs.map((cv) => (
              <CVCard 
                key={cv.id} 
                cv={cv} 
                onClick={() => {
                  // TODO: Navigate to CV detail view
                  console.log('View CV:', cv.id);
                }}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredCvs.length > 0 && (
          <div className="flex items-center justify-center mt-8">
            <nav className="flex items-center space-x-2">
              <button 
                className="px-3 py-2 text-muted-foreground hover:text-foreground" 
                disabled
                data-testid="button-prev-page"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md">1</button>
              <button className="px-4 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md">2</button>
              <button className="px-4 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md">3</button>
              <span className="px-4 py-2 text-muted-foreground">...</span>
              <button className="px-4 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md">12</button>
              <button 
                className="px-3 py-2 text-muted-foreground hover:text-foreground"
                data-testid="button-next-page"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
