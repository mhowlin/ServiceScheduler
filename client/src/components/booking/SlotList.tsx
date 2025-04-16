import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Slot, BookingWithDetails } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

interface SlotAvailability {
  slot: Slot;
  isAvailable: boolean;
  booking: BookingWithDetails | null;
}

interface SlotListProps {
  selectedDate: Date;
  selectedServiceTypeId: number;
  selectedSlot: { slot: Slot; booking: BookingWithDetails | null } | null;
  onSelectSlot: (data: { slot: Slot; booking: BookingWithDetails | null }) => void;
}

export default function SlotList({
  selectedDate,
  selectedServiceTypeId,
  selectedSlot,
  onSelectSlot
}: SlotListProps) {
  // Fetch availability data
  const { data: availability = [], isLoading } = useQuery<SlotAvailability[]>({
    queryKey: ['/api/availability', selectedDate.toISOString().split('T')[0], selectedServiceTypeId],
    queryFn: async ({ queryKey }) => {
      const [_, dateStr, serviceId] = queryKey;
      const response = await fetch(`/api/availability?date=${dateStr}&serviceTypeId=${serviceId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch availability');
      }
      return response.json();
    }
  });

  const formattedDate = format(selectedDate, 'MMMM d, yyyy');

  // Handle slot selection
  const handleSlotClick = (slotData: SlotAvailability) => {
    if (!slotData.isAvailable) return;
    onSelectSlot({
      slot: slotData.slot,
      booking: slotData.booking
    });
  };

  return (
    <Card className="md:col-span-1">
      <CardContent className="p-4 h-[600px] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Available Slots</h2>
          <Badge variant="default" className="text-sm bg-primary text-white px-2 py-1 rounded">
            {formattedDate}
          </Badge>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {availability.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No slots available for this date
              </div>
            ) : (
              availability.map(({ slot, isAvailable, booking }) => {
                const isSelected = selectedSlot?.slot.id === slot.id;
                
                return (
                  <div 
                    key={slot.id}
                    className={`
                      p-3 border rounded-lg transition-all
                      ${isAvailable 
                        ? 'cursor-pointer hover:shadow-sm' 
                        : 'cursor-not-allowed bg-gray-100 border-gray-300'
                      }
                      ${isSelected && isAvailable 
                        ? 'border-primary bg-primary bg-opacity-5' 
                        : ''
                      }
                    `}
                    onClick={() => isAvailable && handleSlotClick({ slot, isAvailable, booking })}
                  >
                    <div className="flex justify-between">
                      <span className="font-medium">{slot.name}</span>
                      {isAvailable ? (
                        <Badge variant={isSelected ? "secondary" : "outline"} className={`
                          text-sm px-2 py-0.5 rounded
                          ${isSelected 
                            ? 'text-primary bg-blue-50' 
                            : 'text-green-600 bg-green-50'
                          }
                        `}>
                          {isSelected ? 'Selected' : 'Available'}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-sm text-gray-600 bg-gray-200 px-2 py-0.5 rounded">
                          Booked
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">9:00 AM - 5:00 PM</div>
                    {!isAvailable && booking && (
                      <div className="mt-1 text-xs text-gray-500">
                        {booking.serviceName}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
