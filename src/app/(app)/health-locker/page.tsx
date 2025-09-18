'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertTriangle,
  Copy,
  FileUp,
  Loader2,
  Lock,
  QrCode,
  Share2,
} from 'lucide-react';
import {useAuth} from '@/context/AuthContext';
import {useFirebase} from '@/context/FirebaseContext';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import {useActionState} from 'react';
import {uploadDocument} from './actions';
import {useToast} from '@/hooks/use-toast';
import {Input} from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import Image from 'next/image';
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';

type Document = {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadDate: string;
};

const initialState = {
  message: null,
  errors: null,
  success: false,
};

export default function HealthLockerPage() {
  const {user, loading} = useAuth();
  const {firestore} = useFirebase();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [uploadState, uploadAction, isUploading] = useActionState(
    uploadDocument,
    initialState
  );
  const {toast} = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (uploadState.message) {
      if (uploadState.success) {
        toast({
          title: 'Success',
          description: uploadState.message,
        });
        formRef.current?.reset();
        setSelectedFile(null);
      } else {
        toast({
          title: 'Upload Failed',
          description: uploadState.message,
          variant: 'destructive',
        });
      }
    }
  }, [uploadState, toast]);

  useEffect(() => {
    if (!user || !firestore) return;

    setIsLoadingDocs(true);
    const q = query(
      collection(firestore, 'users', user.uid, 'documents'),
      orderBy('uploadDate', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const docs = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            fileName: data.fileName,
            fileUrl: data.fileUrl,
            uploadDate: new Date(data.uploadDate).toLocaleDateString(),
          };
        });
        setDocuments(docs);
        setIsLoadingDocs(false);
      },
      error => {
        console.error('Error fetching documents:', error);
        toast({
          title: 'Error',
          description: 'Could not fetch documents.',
          variant: 'destructive',
        });
        setIsLoadingDocs(false);
      }
    );

    return () => unsubscribe();
  }, [user, firestore, toast]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({title: 'Copied to clipboard!'});
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Please log in to access your Health Locker.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Health Locker</h1>
          <p className="text-muted-foreground mt-2">
            Securely store and manage your medical documents.
          </p>
        </div>
        <form ref={formRef} action={uploadAction}>
          <input type="hidden" name="userId" value={user.uid} />
          <input 
            type="file" 
            name="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
            accept="image/*,.pdf,.doc,.docx"
          />
          <div className="flex items-center gap-4">
            {selectedFile && <span className="text-sm text-muted-foreground">{selectedFile.name}</span>}
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}>
              <FileUp className="mr-2 h-4 w-4" />
              Choose File
            </Button>
            <Button type="submit" disabled={isUploading || !selectedFile}>
              {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upload Document
            </Button>
          </div>
           {uploadState?.errors?.file && <p className="text-sm font-medium text-destructive mt-2">{uploadState.errors.file[0]}</p>}
        </form>
      </div>

      <Alert>
          <Lock className="h-4 w-4" />
          <AlertTitle>Your Data is Secure</AlertTitle>
          <AlertDescription>
            All documents are stored securely and are only accessible by you, unless you choose to share them.
          </AlertDescription>
      </Alert>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>My Documents</CardTitle>
          <CardDescription>
            Here is a list of all your uploaded health records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File Name</TableHead>
                <TableHead className="hidden md:table-cell">
                  Upload Date
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingDocs ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : documents.length > 0 ? (
                documents.map(doc => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.fileName}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {doc.uploadDate}
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Share2 className="mr-2 h-4 w-4" />
                            Share
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Share Document</DialogTitle>
                            <DialogDescription>
                              Anyone with this QR code or link can view{' '}
                              <span className="font-semibold">{doc.fileName}</span>.
                              This link does not expire.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex flex-col items-center justify-center space-y-4 py-4">
                            <div className="p-2 border rounded-lg bg-white">
                                <Image
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(doc.fileUrl)}`}
                                    alt="QR code for file"
                                    width={200}
                                    height={200}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">Scan to view</p>
                          </div>
                          <div className="flex items-center space-x-2">
                                <Input
                                    id="share-link"
                                    value={doc.fileUrl}
                                    readOnly
                                />
                                <Button type="button" size="sm" onClick={() => copyToClipboard(doc.fileUrl)}>
                                    <span className="sr-only">Copy</span>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    You have not uploaded any documents yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
