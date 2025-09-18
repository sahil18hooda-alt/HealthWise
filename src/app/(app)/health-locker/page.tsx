
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { Files, QrCode, Upload, Loader2, FileUp, Copy } from 'lucide-react';
import { getDocuments, uploadDocument } from './actions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Image from 'next/image';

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
    const formRef = useRef<HTMLFormElement>(null);
    const [shareLink, setShareLink] = useState('');
    
    useEffect(() => {
      if (user) {
        setShareLink(`${window.location.origin}/shared-locker/${user.uid}`);
      }
    }, [user]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(shareLink);
        toast({ title: 'Copied to clipboard!' });
    }

    useEffect(() => {
        if (user) {
            setIsLoadingDocs(true);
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
            formRef.current?.reset();
             if (user) {
                setIsLoadingDocs(true);
                getDocuments(user.uid).then(docs => {
                    setDocuments(docs as Document[]);
                    setIsLoadingDocs(false);
                });
            }
        }
    }, [state, toast, user]);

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
                <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                            <QrCode className="mr-2 h-4 w-4" />
                            Share Access
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Share Your Health Locker</DialogTitle>
                            <DialogDescription>
                                Anyone with this link will be able to view your documents. Share with caution.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col items-center justify-center space-y-4">
                           <div className="p-4 bg-white rounded-lg">
                             <Image 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareLink)}`}
                                alt="Sharing QR Code"
                                width={200}
                                height={200}
                             />
                           </div>
                           <p className="text-sm text-muted-foreground">Or copy the link below</p>
                           <div className="flex items-center w-full space-x-2">
                                <Input value={shareLink} readOnly />
                                <Button type="button" size="icon" onClick={copyToClipboard}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <form action={formAction} ref={formRef}>
                    <input type="hidden" name="userId" value={user.uid} />
                    <CardHeader>
                        <CardTitle>Upload New Document</CardTitle>
                        <CardDescription>Upload a new medical file to your secure locker. Max file size: 10MB.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="file-upload">Document</Label>
                            <Input id="file-upload" name="file-upload" type="file" required />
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

    