import { useState } from "react";
import UploadArea from "@/components/cv/upload-area";

export default function Upload() {
  const [autoCategories, setAutoCategories] = useState(true);
  const [extractContact, setExtractContact] = useState(true);
  const [checkDuplicates, setCheckDuplicates] = useState(false);
  const [sendNotifications, setSendNotifications] = useState(false);

  return (
    <div className="h-full overflow-y-auto">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Upload CV</h2>
            <p className="text-muted-foreground">Upload and process CV files (PDF, DOCX)</p>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* File Upload Area */}
          <div className="mb-6">
            <UploadArea />
          </div>

          {/* Upload Options */}
          <div className="bg-card rounded-lg border border-border p-6">
            <h4 className="text-lg font-semibold text-foreground mb-4">Processing Options</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    className="rounded border-border" 
                    checked={autoCategories}
                    onChange={(e) => setAutoCategories(e.target.checked)}
                    data-testid="checkbox-auto-categorize"
                  />
                  <span className="text-foreground">Auto-categorize by skills</span>
                </label>
                <p className="text-sm text-muted-foreground mt-1">Automatically tag CVs based on detected skills</p>
              </div>
              
              <div>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    className="rounded border-border" 
                    checked={extractContact}
                    onChange={(e) => setExtractContact(e.target.checked)}
                    data-testid="checkbox-extract-contact"
                  />
                  <span className="text-foreground">Extract contact information</span>
                </label>
                <p className="text-sm text-muted-foreground mt-1">Parse and store contact details separately</p>
              </div>
              
              <div>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    className="rounded border-border" 
                    checked={checkDuplicates}
                    onChange={(e) => setCheckDuplicates(e.target.checked)}
                    data-testid="checkbox-check-duplicates"
                  />
                  <span className="text-foreground">Check for duplicates</span>
                </label>
                <p className="text-sm text-muted-foreground mt-1">Identify similar CVs in the database</p>
              </div>
              
              <div>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    className="rounded border-border" 
                    checked={sendNotifications}
                    onChange={(e) => setSendNotifications(e.target.checked)}
                    data-testid="checkbox-notifications"
                  />
                  <span className="text-foreground">Send completion notifications</span>
                </label>
                <p className="text-sm text-muted-foreground mt-1">Get notified when processing is complete</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
