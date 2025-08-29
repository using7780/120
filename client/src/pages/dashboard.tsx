import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import type { CV } from "@shared/schema";

interface DashboardStats {
  total: number;
  processedToday: number;
  successRate: number;
  topSkills: Array<{ skill: string; count: number }>;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  const { data: recentCvs, isLoading: cvsLoading } = useQuery<CV[]>({
    queryKey: ["/api/cvs"],
  });

  if (statsLoading || cvsLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const recentUploads = recentCvs?.slice(0, 3) || [];

  return (
    <div className="h-full overflow-y-auto">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
            <p className="text-muted-foreground">Manage and analyze your CV database</p>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              data-testid="button-quick-upload"
            >
              <i className="fas fa-upload mr-2"></i>
              Quick Upload
            </button>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total CVs</p>
                <p className="text-3xl font-bold text-foreground" data-testid="text-total-cvs">
                  {stats?.total || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-file-alt text-blue-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-arrow-up text-green-500 mr-1"></i>
              <span className="text-green-500">12%</span>
              <span className="text-muted-foreground ml-1">from last month</span>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Processed Today</p>
                <p className="text-3xl font-bold text-foreground" data-testid="text-processed-today">
                  {stats?.processedToday || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-check text-green-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-arrow-up text-green-500 mr-1"></i>
              <span className="text-green-500">8%</span>
              <span className="text-muted-foreground ml-1">from yesterday</span>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-3xl font-bold text-foreground" data-testid="text-success-rate">
                  {stats?.successRate || 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-chart-line text-purple-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-arrow-up text-green-500 mr-1"></i>
              <span className="text-green-500">2.1%</span>
              <span className="text-muted-foreground ml-1">improvement</span>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Storage Used</p>
                <p className="text-3xl font-bold text-foreground">68%</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-hdd text-orange-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-muted-foreground">2.1 GB of 3 GB used</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Recent Uploads</h3>
            <div className="space-y-4">
              {recentUploads.length === 0 ? (
                <p className="text-muted-foreground">No recent uploads</p>
              ) : (
                recentUploads.map((cv) => (
                  <div key={cv.id} className="flex items-center justify-between border-b border-border pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <i className={`fas ${cv.fileType === 'application/pdf' ? 'fa-file-pdf' : 'fa-file-word'} text-blue-600`}></i>
                      </div>
                      <div>
                        <p className="font-medium text-foreground" data-testid={`text-filename-${cv.id}`}>
                          {cv.fileName || `${cv.firstName}_${cv.lastName}_CV`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(cv.uploadedAt), 'MMM d, h:mm a')}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      cv.processingStatus === 'processed' 
                        ? 'bg-green-100 text-green-800' 
                        : cv.processingStatus === 'processing'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {cv.processingStatus.charAt(0).toUpperCase() + cv.processingStatus.slice(1)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Top Skills</h3>
            <div className="space-y-3">
              {stats?.topSkills.length === 0 ? (
                <p className="text-muted-foreground">No skills data available</p>
              ) : (
                stats?.topSkills.map((skill, index) => (
                  <div key={skill.skill} className="flex items-center justify-between">
                    <span className="text-foreground" data-testid={`text-skill-${index}`}>
                      {skill.skill}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div 
                          className="h-2 bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${Math.min((skill.count / (stats?.topSkills[0]?.count || 1)) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-muted-foreground w-8" data-testid={`text-skill-count-${index}`}>
                        {skill.count}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
