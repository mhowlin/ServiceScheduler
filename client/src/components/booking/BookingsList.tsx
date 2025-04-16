import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Search, Filter } from "lucide-react";
import { BookingWithDetails } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BookingsList() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: bookings = [], isLoading } = useQuery<BookingWithDetails[]>({
    queryKey: ['/api/bookings'],
  });
  
  // Filter bookings based on search term
  const filteredBookings = searchTerm 
    ? bookings.filter(booking => 
        booking.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.vin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.reference.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : bookings;
  
  const handleCancelBooking = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this booking?")) {
      return;
    }
    
    try {
      await apiRequest("POST", `/api/bookings/${id}/cancel`);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      
      toast({
        title: "Booking Cancelled",
        description: "The booking has been cancelled successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel booking",
        variant: "destructive"
      });
    }
  };
  
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Current Bookings</h2>
          <div className="flex space-x-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search bookings..."
                className="pl-8 pr-4"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className="bg-primary text-white">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
        
        {/* Bookings Table */}
        {isLoading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Slot</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Service</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">VIN</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No bookings found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium text-gray-900">
                        {format(new Date(booking.date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {booking.slotName}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {booking.serviceName}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {booking.contactName}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {booking.vin}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`
                            px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                            ${booking.status === 'confirmed' 
                              ? 'bg-green-100 text-green-800' 
                              : booking.status === 'pending' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-red-100 text-red-800'
                            }
                          `}
                        >
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          className="text-primary hover:text-primary-dark mr-3"
                        >
                          View
                        </Button>
                        {booking.status !== 'cancelled' && (
                          <Button 
                            variant="ghost" 
                            className="text-red-600 hover:text-red-800"
                            onClick={() => handleCancelBooking(booking.id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
        
        {/* Pagination */}
        {filteredBookings.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6 mt-4">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">1</span> to{" "}
                <span className="font-medium">{filteredBookings.length}</span> of{" "}
                <span className="font-medium">{filteredBookings.length}</span> results
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
