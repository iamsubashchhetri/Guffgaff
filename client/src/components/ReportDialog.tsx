import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import type { ReportReason, ReportSubmission } from "@shared/schema";

interface ReportDialogProps {
  open: boolean;
  onClose: () => void;
  reportedUserId: string;
  onSubmit: (report: ReportSubmission) => void;
}

const reportReasons: { value: ReportReason; label: string; labelNepali: string }[] = [
  { value: "inappropriate_content", label: "Inappropriate content", labelNepali: "अनुचित सामग्री" },
  { value: "harassment", label: "Harassment", labelNepali: "उत्पीडन" },
  { value: "spam", label: "Spam", labelNepali: "स्प्याम" },
  { value: "other", label: "Other", labelNepali: "अन्य" },
];

export function ReportDialog({ open, onClose, reportedUserId, onSubmit }: ReportDialogProps) {
  const [selectedReasons, setSelectedReasons] = useState<ReportReason[]>([]);
  const [details, setDetails] = useState("");

  const handleSubmit = () => {
    if (selectedReasons.length === 0) return;

    onSubmit({
      reason: selectedReasons[0], // Use first selected reason
      details,
      reportedUserId,
    });

    // Reset form
    setSelectedReasons([]);
    setDetails("");
  };

  const toggleReason = (reason: ReportReason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-report">
        <DialogHeader>
          <DialogTitle>रिपोर्ट / Report User</DialogTitle>
          <DialogDescription>
            Help us keep the community safe by reporting inappropriate behavior
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Reason for reporting:</Label>
            {reportReasons.map((reason) => (
              <div key={reason.value} className="flex items-center space-x-2">
                <Checkbox
                  id={reason.value}
                  checked={selectedReasons.includes(reason.value)}
                  onCheckedChange={() => toggleReason(reason.value)}
                  data-testid={`checkbox-${reason.value}`}
                />
                <Label
                  htmlFor={reason.value}
                  className="text-sm font-normal cursor-pointer"
                >
                  {reason.labelNepali} / {reason.label}
                </Label>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="details">Additional details (optional):</Label>
            <Textarea
              id="details"
              placeholder="Provide more information about the issue..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              data-testid="textarea-report-details"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-report">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={selectedReasons.length === 0}
            data-testid="button-submit-report"
          >
            Submit Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
