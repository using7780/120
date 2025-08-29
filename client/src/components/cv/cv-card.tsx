import { format } from "date-fns";
import type { CV } from "@shared/schema";

interface CVCardProps {
  cv: CV;
  onClick?: () => void;
}

export default function CVCard({ cv, onClick }: CVCardProps) {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-blue-100 text-blue-600',
      'bg-purple-100 text-purple-600',
      'bg-green-100 text-green-600',
      'bg-orange-100 text-orange-600',
      'bg-pink-100 text-pink-600',
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  const workExperience = Array.isArray(cv.workExperience) ? cv.workExperience : [];
  const education = Array.isArray(cv.education) ? cv.education : [];
  const totalExperience = workExperience.length;
  const highestEducation = education.length > 0 ? education[0]?.degree : 'N/A';

  return (
    <div 
      className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={onClick}
      data-testid={`card-cv-${cv.id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getAvatarColor(cv.firstName)}`}>
            <span className="font-semibold" data-testid={`text-initials-${cv.id}`}>
              {getInitials(cv.firstName, cv.lastName)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-foreground" data-testid={`text-name-${cv.id}`}>
              {cv.firstName} {cv.lastName}
            </h3>
            <p className="text-sm text-muted-foreground" data-testid={`text-title-${cv.id}`}>
              {cv.professionalTitle || 'Professional'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            {format(new Date(cv.uploadedAt), 'MMM d')}
          </p>
          <div className="flex items-center mt-1">
            <div className={`w-2 h-2 rounded-full mr-1 ${
              cv.processingStatus === 'processed' ? 'bg-green-500' :
              cv.processingStatus === 'processing' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}></div>
            <span className={`text-xs capitalize ${
              cv.processingStatus === 'processed' ? 'text-green-600' :
              cv.processingStatus === 'processing' ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {cv.processingStatus}
            </span>
          </div>
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">Skills:</p>
        <div className="flex flex-wrap gap-1">
          {cv.skills?.slice(0, 3).map((skill, index) => (
            <span 
              key={index} 
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
              data-testid={`text-skill-${cv.id}-${index}`}
            >
              {skill}
            </span>
          ))}
          {cv.skills && cv.skills.length > 3 && (
            <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">
              +{cv.skills.length - 3}
            </span>
          )}
          {(!cv.skills || cv.skills.length === 0) && (
            <span className="text-xs text-muted-foreground">No skills listed</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          <i className="fas fa-briefcase mr-1"></i>
          <span data-testid={`text-experience-${cv.id}`}>
            {totalExperience} {totalExperience === 1 ? 'position' : 'positions'}
          </span>
        </span>
        <span className="text-muted-foreground">
          <i className="fas fa-graduation-cap mr-1"></i>
          <span data-testid={`text-education-${cv.id}`}>
            {highestEducation}
          </span>
        </span>
        <span className="text-muted-foreground">
          <i className="fas fa-envelope mr-1"></i>
          <span data-testid={`text-email-${cv.id}`}>
            {cv.email || 'N/A'}
          </span>
        </span>
      </div>
    </div>
  );
}
