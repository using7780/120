import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertCvSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { InsertCV } from "@shared/schema";

interface WorkExperience {
  jobTitle: string;
  company: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description: string;
}

interface Education {
  degree: string;
  fieldOfStudy: string;
  institution: string;
  graduationYear?: number;
}

export default function Create() {
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([
    { jobTitle: "", company: "", startDate: "", endDate: "", current: false, description: "" }
  ]);
  const [educationList, setEducationList] = useState<Education[]>([
    { degree: "", fieldOfStudy: "", institution: "", graduationYear: undefined }
  ]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<InsertCV>({
    resolver: zodResolver(insertCvSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      professionalTitle: "",
      address: "",
      summary: "",
      skills: [],
      workExperience: [],
      education: [],
      processingStatus: "processed",
      fileName: undefined,
      fileType: undefined,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCV) => {
      return apiRequest("POST", "/api/cvs", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cvs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "CV created successfully",
      });
      form.reset();
      setSkills([]);
      setWorkExperiences([{ jobTitle: "", company: "", startDate: "", endDate: "", current: false, description: "" }]);
      setEducationList([{ degree: "", fieldOfStudy: "", institution: "", graduationYear: undefined }]);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create CV",
      });
    },
  });

  const onSubmit = (data: InsertCV) => {
    const payload = {
      ...data,
      skills,
      workExperience: workExperiences.filter(exp => exp.jobTitle || exp.company),
      education: educationList.filter(edu => edu.degree || edu.institution),
    };
    createMutation.mutate(payload);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const addWorkExperience = () => {
    setWorkExperiences([...workExperiences, { 
      jobTitle: "", company: "", startDate: "", endDate: "", current: false, description: "" 
    }]);
  };

  const updateWorkExperience = (index: number, field: keyof WorkExperience, value: string | boolean) => {
    const updated = [...workExperiences];
    updated[index] = { ...updated[index], [field]: value };
    setWorkExperiences(updated);
  };

  const addEducation = () => {
    setEducationList([...educationList, { 
      degree: "", fieldOfStudy: "", institution: "", graduationYear: undefined 
    }]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string | number) => {
    const updated = [...educationList];
    updated[index] = { ...updated[index], [field]: value };
    setEducationList(updated);
  };

  return (
    <div className="h-full overflow-y-auto">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Create CV</h2>
            <p className="text-muted-foreground">Build a new CV using our structured form</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline"
              data-testid="button-preview"
            >
              <i className="fas fa-eye mr-2"></i>
              Preview
            </Button>
            <Button 
              variant="outline"
              data-testid="button-save-draft"
            >
              <i className="fas fa-save mr-2"></i>
              Save Draft
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Information */}
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter first name" 
                            {...field} 
                            data-testid="input-first-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter last name" 
                            {...field} 
                            data-testid="input-last-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="Enter email address" 
                            {...field} 
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input 
                            type="tel" 
                            placeholder="Enter phone number" 
                            {...field} 
                            value={field.value || ''}
                            data-testid="input-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="professionalTitle"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Professional Title</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Senior Software Engineer" 
                            {...field} 
                            value={field.value || ''}
                            data-testid="input-professional-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter full address" 
                            rows={2} 
                            {...field} 
                            value={field.value || ''}
                            data-testid="input-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Professional Summary */}
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Professional Summary</h3>
                <FormField
                  control={form.control}
                  name="summary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Write a brief professional summary highlighting key achievements and skills..." 
                          rows={4} 
                          {...field} 
                          value={field.value || ''}
                          data-testid="input-summary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Work Experience */}
              <div className="bg-card rounded-lg border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Work Experience</h3>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={addWorkExperience}
                    data-testid="button-add-experience"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Add Experience
                  </Button>
                </div>
                
                {workExperiences.map((exp, index) => (
                  <div key={index} className="border border-border rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Job Title</label>
                        <Input 
                          placeholder="Enter job title"
                          value={exp.jobTitle}
                          onChange={(e) => updateWorkExperience(index, 'jobTitle', e.target.value)}
                          data-testid={`input-job-title-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Company</label>
                        <Input 
                          placeholder="Enter company name"
                          value={exp.company}
                          onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                          data-testid={`input-company-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Start Date</label>
                        <Input 
                          type="month"
                          value={exp.startDate}
                          onChange={(e) => updateWorkExperience(index, 'startDate', e.target.value)}
                          data-testid={`input-start-date-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">End Date</label>
                        <Input 
                          type="month"
                          value={exp.endDate}
                          onChange={(e) => updateWorkExperience(index, 'endDate', e.target.value)}
                          disabled={exp.current}
                          data-testid={`input-end-date-${index}`}
                        />
                        <label className="flex items-center mt-2">
                          <input 
                            type="checkbox" 
                            className="rounded border-border mr-2"
                            checked={exp.current}
                            onChange={(e) => updateWorkExperience(index, 'current', e.target.checked)}
                            data-testid={`checkbox-current-position-${index}`}
                          />
                          <span className="text-sm text-muted-foreground">Current position</span>
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                      <Textarea 
                        rows={3} 
                        placeholder="Describe your responsibilities, achievements, and key contributions..."
                        value={exp.description}
                        onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
                        data-testid={`input-description-${index}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="bg-card rounded-lg border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Education</h3>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={addEducation}
                    data-testid="button-add-education"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Add Education
                  </Button>
                </div>
                
                {educationList.map((edu, index) => (
                  <div key={index} className="border border-border rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Degree</label>
                        <Input 
                          placeholder="e.g., Bachelor of Science"
                          value={edu.degree}
                          onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                          data-testid={`input-degree-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Field of Study</label>
                        <Input 
                          placeholder="e.g., Computer Science"
                          value={edu.fieldOfStudy}
                          onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
                          data-testid={`input-field-of-study-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Institution</label>
                        <Input 
                          placeholder="Enter institution name"
                          value={edu.institution}
                          onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                          data-testid={`input-institution-${index}`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Graduation Year</label>
                        <Input 
                          type="number" 
                          placeholder="2020"
                          value={edu.graduationYear || ''}
                          onChange={(e) => updateEducation(index, 'graduationYear', parseInt(e.target.value))}
                          data-testid={`input-graduation-year-${index}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Skills */}
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Skills</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Add Skills</label>
                    <div className="flex space-x-2">
                      <Input 
                        className="flex-1"
                        placeholder="Enter a skill and press Add"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        data-testid="input-new-skill"
                      />
                      <Button 
                        type="button" 
                        onClick={addSkill}
                        data-testid="button-add-skill"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Selected Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full flex items-center"
                          data-testid={`text-skill-${index}`}
                        >
                          {skill}
                          <button 
                            type="button" 
                            className="ml-2 text-blue-600 hover:text-blue-800"
                            onClick={() => removeSkill(index)}
                            data-testid={`button-remove-skill-${index}`}
                          >
                            <i className="fas fa-times text-xs"></i>
                          </button>
                        </span>
                      ))}
                      {skills.length === 0 && (
                        <p className="text-sm text-muted-foreground">No skills added yet</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6">
                <Button 
                  type="button" 
                  variant="outline"
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  data-testid="button-save-as-draft"
                >
                  Save as Draft
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending}
                  data-testid="button-create-cv"
                >
                  {createMutation.isPending ? (
                    <>
                      <div className="loading-spinner mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save mr-2"></i>
                      Create CV
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
