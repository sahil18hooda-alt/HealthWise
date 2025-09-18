
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { Files, QrCode, Upload } from 'lucide-react';

const sampleFiles = [
    { name: 'Blood Test Report - Jan 2024.pdf', date: '2024-01-15', type: 'Lab Report' },
    { name: 'MRI Scan - Spine.jpg', date: '2023-11-20', type: 'Imaging' },
    { name: 'Dr. Sharma Prescription.pdf', date: '2023-10-05', type: 'Prescription' },
    { name: 'Annual Health Checkup.pdf', date: '2023-08-01', type: 'Report' },
];

export default function HealthLockerPage() {
    const { user } = useAuth();

    if (!user) {
        // Auth context should redirect, but this is a fallback.
        return null;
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
                <CardHeader>
                    <CardTitle>Upload New Document</CardTitle>
                    <CardDescription>Upload a new medical file to your secure locker.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10 dark:border-gray-100/25">
                        <div className="text-center">
                            <Files className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="mt-4 flex text-sm leading-6">
                                <label
                                    htmlFor="file-upload"
                                    className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 hover:text-primary/80"
                                >
                                    <span>Upload a file</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs leading-5 text-muted-foreground">PDF, PNG, JPG up to 10MB</p>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <Button disabled>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Document
                        </Button>
                    </div>
                </CardContent>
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
                            {sampleFiles.map((file) => (
                                <TableRow key={file.name}>
                                    <TableCell className="font-medium">{file.name}</TableCell>
                                    <TableCell>{file.type}</TableCell>
                                    <TableCell>{file.date}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">View</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
