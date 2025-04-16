import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Slot, ServiceType, insertBookingSchema, BookingWithDetails } from "@shared/schema";
import { z } from "zod";

interface BookingFormProps {
  selectedDate: Date;
  selectedSlot: Slot | undefined;
  selectedServiceTypeId: number;
  serviceTypes: ServiceType[];
  onBookingSuccess: (booking: BookingWithDetails) => void;
}

// Extend the booking schema with terms acceptance
const bookingFormSchema = insertBookingSchema.extend({
  termsAccepted: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and conditions"
  })
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function BookingForm({
  selectedDate,
  selectedSlot,
  selectedServiceTypeId,
  serviceTypes,
  onBookingSuccess
}: BookingFormProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      vin: "",
      dealerCode: "",
      notes: "",
      termsAccepted: false,
      date: selectedDate,
      slotId: selectedSlot?.id || 0,
      serviceTypeId: selectedServiceTypeId
    }
  });
  
  // Update form values when props change
  useEffect(() => {
    if (selectedDate) form.setValue("date", selectedDate);
    if (selectedSlot?.id) form.setValue("slotId", selectedSlot.id);
    if (selectedServiceTypeId) form.setValue("serviceTypeId", selectedServiceTypeId);
  }, [selectedDate, selectedSlot, selectedServiceTypeId, form]);
  
  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      const { termsAccepted, ...bookingData } = data;
      const res = await apiRequest("POST", "/api/bookings", bookingData);
      return res.json();
    },
    onSuccess: (data: BookingWithDetails) => {
      setSubmitting(false);
      onBookingSuccess(data);
      form.reset();
    },
    onError: (error: Error) => {
      setSubmitting(false);
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });
  
  const onSubmit = (data: BookingFormValues) => {
    if (!selectedSlot) {
      toast({
        title: "Error",
        description: "Please select a slot",
        variant: "destructive"
      });
      return;
    }
    
    setSubmitting(true);
    createBookingMutation.mutate(data);
  };
  
  const selectedService = serviceTypes.find(s => s.id === selectedServiceTypeId);
  const formattedDate = format(selectedDate, 'MMMM d, yyyy');
  
  // Calculate duration in days
  const durationInDays = selectedService ? Math.ceil(selectedService.duration / 8) : 0;
  
  return (
    <Card className="md:col-span-1">
      <CardContent className="p-4">
        <h2 className="text-xl font-semibold mb-4">Book Service</h2>
        
        {/* Selected Slot Summary */}
        <div className="mb-6 p-3 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-primary">Booking Summary</h3>
          <div className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium">{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Time:</span>
              <span className="font-medium">9:00 AM - 5:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Slot:</span>
              <span className="font-medium">
                {selectedSlot ? selectedSlot.name : "No slot selected"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Service:</span>
              <span className="font-medium">
                {selectedService ? selectedService.name : "No service selected"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-medium">
                {selectedService ? `${selectedService.duration} hours (${durationInDays} business days)` : "-"}
              </span>
            </div>
          </div>
        </div>
        
        {/* Booking Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Contact Information */}
            <FormField
              control={form.control}
              name="contactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="contactPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Vehicle Information */}
            <div className="border-t pt-4 mt-4">
              <h3 className="text-lg font-medium mb-3">Vehicle Information</h3>
              
              <FormField
                control={form.control}
                name="vin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle Identification Number (VIN)</FormLabel>
                    <FormControl>
                      <Input maxLength={17} {...field} />
                    </FormControl>
                    <FormDescription>
                      Enter the 17-character VIN
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="dealerCode"
                render={({ field }) => (
                  <FormItem className="mt-3">
                    <FormLabel>Dealer Code</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem className="mt-3">
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        rows={3} 
                        value={field.value || ''} 
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Terms and Submit */}
            <div className="pt-4">
              <FormField
                control={form.control}
                name="termsAccepted"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        I agree to the terms and conditions
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="mt-4 w-full bg-primary"
                disabled={!selectedSlot || submitting}
              >
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  "Confirm Booking"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
