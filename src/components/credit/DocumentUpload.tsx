import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface UploadedDocument {
  type: string;
  url: string;
  name: string;
}

interface DocumentUploadProps {
  userId: string;
  applicationId?: string;
  onDocumentsChange: (documents: any) => void;
  existingDocuments?: any;
}

export const DocumentUpload = ({ 
  userId, 
  applicationId,
  onDocumentsChange,
  existingDocuments 
}: DocumentUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<{
    national_id?: UploadedDocument;
    salary_slip?: UploadedDocument;
  }>(existingDocuments || {});

  const uploadDocument = async (file: File, type: 'national_id' | 'salary_slip') => {
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({ description: "حجم فایل نباید بیشتر از ۵ مگابایت باشد", variant: "destructive" });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({ description: "فقط فایل‌های JPG، PNG و PDF مجاز هستند", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${type}_${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('credit-documents')
        .upload(fileName, file);

      if (error) throw error;

      const newDoc = {
        type,
        url: data.path,
        name: file.name,
      };

      const updatedDocs = {
        ...documents,
        [type]: newDoc,
      };

      setDocuments(updatedDocs);
      onDocumentsChange(updatedDocs);

      // Update credit application if exists
      if (applicationId) {
        await supabase
          .from('credit_applications')
          .update({ documents: updatedDocs as any })
          .eq('id', applicationId);
      }

      toast({ description: "فایل با موفقیت آپلود شد" });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({ description: "خطا در آپلود فایل", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const removeDocument = async (type: 'national_id' | 'salary_slip') => {
    try {
      const doc = documents[type];
      if (doc?.url) {
        await supabase.storage
          .from('credit-documents')
          .remove([doc.url]);
      }

      const updatedDocs = { ...documents };
      delete updatedDocs[type];
      
      setDocuments(updatedDocs);
      onDocumentsChange(updatedDocs);

      if (applicationId) {
        await supabase
          .from('credit_applications')
          .update({ documents: updatedDocs as any })
          .eq('id', applicationId);
      }

      toast({ description: "فایل حذف شد" });
    } catch (error) {
      console.error('Remove error:', error);
      toast({ description: "خطا در حذف فایل", variant: "destructive" });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>آپلود مدارک</CardTitle>
        <CardDescription>
          لطفاً تصویر کارت ملی و فیش حقوقی خود را آپلود کنید
          <span className="block text-destructive text-xs mt-1">* آپلود هر دو مدرک الزامی است</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* National ID */}
        <div className="space-y-2">
          <Label>تصویر کارت ملی <span className="text-destructive">*</span></Label>
          {documents.national_id ? (
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <CheckCircle className="h-5 w-5 text-success" />
              <div className="flex-1">
                <p className="font-medium text-sm">{documents.national_id.name}</p>
                <p className="text-xs text-muted-foreground">آپلود شده</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeDocument('national_id')}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <Input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadDocument(file, 'national_id');
                }}
                disabled={uploading}
                className="hidden"
                id="national-id-upload"
              />
              <Label htmlFor="national-id-upload" className="cursor-pointer">
                <Button variant="outline" disabled={uploading} asChild>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? "در حال آپلود..." : "انتخاب فایل"}
                  </span>
                </Button>
              </Label>
              <p className="text-xs text-muted-foreground mt-2">
                JPG, PNG یا PDF - حداکثر ۵ مگابایت
              </p>
            </div>
          )}
        </div>

        {/* Salary Slip */}
        <div className="space-y-2">
          <Label>فیش حقوقی <span className="text-destructive">*</span></Label>
          {documents.salary_slip ? (
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <CheckCircle className="h-5 w-5 text-success" />
              <div className="flex-1">
                <p className="font-medium text-sm">{documents.salary_slip.name}</p>
                <p className="text-xs text-muted-foreground">آپلود شده</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeDocument('salary_slip')}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <Input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadDocument(file, 'salary_slip');
                }}
                disabled={uploading}
                className="hidden"
                id="salary-slip-upload"
              />
              <Label htmlFor="salary-slip-upload" className="cursor-pointer">
                <Button variant="outline" disabled={uploading} asChild>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? "در حال آپلود..." : "انتخاب فایل"}
                  </span>
                </Button>
              </Label>
              <p className="text-xs text-muted-foreground mt-2">
                JPG, PNG یا PDF - حداکثر ۵ مگابایت
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};