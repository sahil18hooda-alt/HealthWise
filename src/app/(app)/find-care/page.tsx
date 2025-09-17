
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Search, Phone, Calendar, Clock } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { useAppointment } from '@/context/AppointmentContext';

const careProviders = [
    {
        type: 'doctor',
        name: 'Dr. Priya Sharma',
        specialty: 'Cardiologist',
        rating: 4.9,
        reviews: 128,
        address: '123 Karol Bagh, New Delhi',
        phone: '+91 98765 43210',
        imageId: 'doctor-1'
    },
    {
        type: 'doctor',
        name: 'Dr. Arjun Singh',
        specialty: 'Dermatologist',
        rating: 4.8,
        reviews: 94,
        address: '456 Hauz Khas, New Delhi',
        phone: '+91 98765 43211',
        imageId: 'doctor-2'
    },
    {
        type: 'hospital',
        name: 'Indraprastha Apollo Hospital',
        specialty: 'General & Emergency Care',
        rating: 4.5,
        reviews: 512,
        address: 'Sarita Vihar, New Delhi',
        phone: '+91 11 2692 5858',
        imageId: 'hospital-1'
    },
    {
        type: 'doctor',
        name: 'Dr. Ananya Gupta',
        specialty: 'Pediatrician',
        rating: 5.0,
        reviews: 210,
        address: '101 Lajpat Nagar, New Delhi',
        phone: '+91 98765 43212',
        imageId: 'doctor-3'
    },
    {
        type: 'hospital',
        name: 'Max Healthcare Hospital',
        specialty: 'Specialized Surgery',
        rating: 4.7,
        reviews: 340,
        address: 'Saket, New Delhi',
        phone: '+91 11 2651 5050',
        imageId: 'hospital-2'
    },
    {
        type: 'hospital',
        name: 'Fortis Escorts Heart Institute',
        specialty: 'Family Medicine',
        rating: 4.6,
        reviews: 150,
        address: 'Okhla, New Delhi',
        phone: '+91 11 4713 5000',
        imageId: 'hospital-3'
    },
];

const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'];


export default function FindCarePage() {
    const [selectedProvider, setSelectedProvider] = React.useState<(typeof careProviders)[0] | null>(null);
    const [selectedDate, setSelectedDate] = React.useState<Date>();
    const [selectedTime, setSelectedTime] = React.useState<string>('');
    const { setAppointment } = useAppointment();

    const handleBookAppointment = () => {
        if (selectedProvider && selectedDate && selectedTime) {
            setAppointment({
                provider: selectedProvider,
                date: selectedDate,
                time: selectedTime,
            });
            setSelectedDate(undefined);
            setSelectedTime('');
        }
    }

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-3xl font-bold tracking-tight">Find a Doctor or Hospital</h1>
                <p className="text-muted-foreground mt-2">Search for healthcare providers near you.</p>
            </div>

            <Card className="shadow-lg">
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input placeholder="Search by name, specialty, or location..." className="pl-10" />
                    </div>
                    <Select>
                        <SelectTrigger className="w-full md:w-[200px]">
                            <SelectValue placeholder="Filter by specialty" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="cardiologist">Cardiologist</SelectItem>
                            <SelectItem value="dermatologist">Dermatologist</SelectItem>
                            <SelectItem value="pediatrician">Pediatrician</SelectItem>
                            <SelectItem value="general">General Care</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            <Dialog>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {careProviders.map((provider) => {
                        const image = PlaceHolderImages.find(img => img.id === provider.imageId);
                        return (
                            <DialogTrigger key={provider.name} asChild onClick={() => { setSelectedProvider(provider); setSelectedDate(undefined); setSelectedTime(''); }}>
                                <Card className="overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                                    {image && (
                                        <div className="relative h-48 w-full">
                                            <Image 
                                                src={image.imageUrl} 
                                                alt={image.description} 
                                                fill 
                                                className="object-cover" 
                                                data-ai-hint={image.imageHint}
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            />
                                        </div>
                                    )}
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle>{provider.name}</CardTitle>
                                                <CardDescription>{provider.specialty}</CardDescription>
                                            </div>
                                            <Badge variant={provider.type === 'doctor' ? 'default' : 'secondary'} className="capitalize">{provider.type}</Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="h-4 w-4 shrink-0" />
                                            <span>{provider.address}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-sm font-medium">
                                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                            <span>{provider.rating}</span>
                                            <span className="text-muted-foreground font-normal">({provider.reviews} reviews)</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </DialogTrigger>
                        )
                    })}
                </div>
                {selectedProvider && (
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>{selectedProvider.name}</DialogTitle>
                            <DialogDescription>{selectedProvider.specialty}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                             <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-muted-foreground" />
                                <span className="text-muted-foreground">{selectedProvider.address}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-5 w-5 text-muted-foreground" />
                                <span className="text-muted-foreground">{selectedProvider.phone}</span>
                            </div>
                            <div className='border-t pt-4'>
                                <h3 className='font-semibold mb-4'>Book an Appointment</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                     <Popover>
                                        <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !selectedDate && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                        <CalendarComponent
                                            mode="single"
                                            selected={selectedDate}
                                            onSelect={setSelectedDate}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <Select onValueChange={setSelectedTime} value={selectedTime}>
                                        <SelectTrigger>
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4" />
                                                <SelectValue placeholder="Select a time" />
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {timeSlots.map(slot => (
                                                <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                        <DialogClose asChild>
                            <Button className="w-full" onClick={handleBookAppointment} disabled={!selectedDate || !selectedTime}>
                                <Calendar className="mr-2 h-4 w-4" />
                                Confirm Appointment
                            </Button>
                        </DialogClose>
                    </DialogContent>
                )}
            </Dialog>
        </div>
    );
}
