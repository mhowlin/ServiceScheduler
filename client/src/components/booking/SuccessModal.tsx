import { Check } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookingWithDetails } from "@shared/schema";

interface SuccessModalProps {
  booking: BookingWithDetails;
  onClose: () => void;
}

export default function SuccessModal({ booking, onClose }: SuccessModalProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
      <Card className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
        <CardContent className="p-0">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">Booking Confirmed!</h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500">
                Your service has been booked successfully. A confirmation email has been sent to your email address.
              </p>
            </div>
            <div className="mt-5 p-4 bg-gray-50 rounded-md">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Booking Reference:</span>
                <span className="font-medium">#{booking.reference}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">{format(new Date(booking.date), 'MMMM d, yyyy')}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{booking.serviceName}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Slot:</span>
                <span className="font-medium">{booking.slotName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">VIN:</span>
                <span className="font-medium">{booking.vin}</span>
              </div>
            </div>
            <div className="mt-5">
              <Button 
                onClick={onClose}
                className="w-full bg-primary text-white"
              >
                Done
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
