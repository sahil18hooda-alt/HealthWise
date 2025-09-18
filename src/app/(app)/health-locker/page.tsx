
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { Files, QrCode, Upload, Loader2, FileCheck2, Trash2 } from 'lucide-react';
import { getDocuments, uploadDocument } from './actions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

type Document = {
    id: string;
    fileName: string;
    fileType: string;
    uploadedAt: { toDate: () => Date };
    downloadUrl: string;
};

type FormState = {
  success?: boolean;
  message?: string;
  errors?: { file?: string[] };
} | null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
      Upload Document
    </Button>
  );
}

export default function HealthLockerPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [state, formAction] = useActionState<FormState, FormData>(uploadDocument, null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoadingDocs, setIsLoadingDocs] = useState(true);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    useEffect(() => {
        if (user) {
            getDocuments(user.uid).then(docs => {
                setDocuments(docs as Document[]);
                setIsLoadingDocs(false);
            });
        }
    }, [user]);
    
    useEffect(() => {
        if (state?.message) {
            toast({
                title: state.success ? 'Success' : 'Error',
                description: state.message,
                variant: state.success ? 'default' : 'destructive',
            });
        }
        if (state?.success) {
            setSelectedFile(null);
            if(fileInputRef.current) fileInputRef.current.value = "";
             if (user) {
                getDocuments(user.uid).then(docs => setDocuments(docs as Document[]));
            }
        }
    }, [state, toast, user]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const clearSelection = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    if (!user) {
        return null; // Auth context handles redirects
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your Health Locker</h1>
                    <p className="text-muted-foreground mt-2">
                        Welcome, {user.email}. Securely manage and share your medical documents.
                    </p>
                </div>
                <Button>
                    <QrCode className="mr-2 h-4 w-4" />
                    Share Access
                </Button>
            </div>

            <Card>
                <form action={formAction}>
                    <input type="hidden" name="userId" value={user.uid} />
                    <CardHeader>
                        <CardTitle>Upload New Document</CardTitle>
                        <CardDescription>Upload a new medical file to your secure locker. Max file size: 10MB.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10 dark:border-gray-100/25">
                           <div className="text-center">
                                {selectedFile ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <FileCheck2 className="mx-auto h-12 w-12 text-green-500" />
                                        <p className="font-medium">{selectedFile.name}</p>
                                        <p className="text-xs text-muted-foreground">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</p>
                                        <Button variant="ghost" size="sm" onClick={clearSelection} type="button">
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Remove
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        <Files className="mx-auto h-12 w-12 text-gray-400" />
                                        <div className="mt-4 flex text-sm leading-6">
                                            <label
                                                htmlFor="file-upload"
                                                className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 hover:text-primary/80"
                                            >
                                                <span>Upload a file</span>
                                                <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs leading-5 text-muted-foreground">PDF, PNG, JPG up to 10MB</p>
                                    </>
                                )}
                            </div>
                        </div>
                        {state?.errors?.file && <p className="text-sm font-medium text-destructive mt-2">{state.errors.file[0]}</p>}
                        <div className="mt-6 flex justify-end">
                           <SubmitButton />
                        </div>
                    </CardContent>
                </form>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Documents</CardTitle>
                    <CardDescription>All your uploaded medical files in one place.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>File Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date Uploaded</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                           {isLoadingDocs ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                           ) : documents.length > 0 ? (
                                documents.map((file) => (
                                    <TableRow key={file.id}>
                                        <TableCell className="font-medium">{file.fileName}</TableCell>
                                        <TableCell>{file.fileType}</TableCell>
                                        <TableCell>{format(file.uploadedAt.toDate(), 'PPP')}</TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="ghost" size="sm">
                                                <a href={file.downloadUrl} target="_blank" rel="noopener noreferrer">View</a>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">No documents uploaded yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
