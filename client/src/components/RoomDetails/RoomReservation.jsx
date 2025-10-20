import PropTypes from "prop-types";
import Button from "../Shared/Button/Button";
import { useState } from "react";
import { DateRange } from "react-date-range";
import { differenceInCalendarDays } from "date-fns";
import BookingModal from "../Modal/BookingModal";
import useAuth from "../../hooks/useAuth";

const RoomReservation = ({ room }) => {
  const { user } = useAuth();

  const [state, setState] = useState([
    {
      startDate: new Date(room?.availability?.startDate),
      endDate: new Date(room?.availability?.endDate),
      key: "selection",
    },
  ]);
  const [isOpen, setIsOpen] = useState(false);

  const closeModal = () => {
    setIsOpen(false);
  };
  const totalPrice = parseInt(
    differenceInCalendarDays(
      new Date(room?.availability?.endDate || Date.now()),
      new Date(room?.availability?.startDate || Date.now())
    ) * (room?.price || 0)
  );

  // (new Date(room.availability.endDate) - new Date(room.availability.startDate))

  console.log(totalPrice);
  // const handleModalOpen = () => {
  //   setIsOpen(true);
  // };

  return (
    <div className="rounded-xl border-[1px] border-neutral-200 overflow-hidden bg-white">
      <div className="flex items-center gap-1 p-4">
        <div className="text-2xl font-semibold">$ {room?.price}</div>
        <div className="font-light text-neutral-600">night</div>
      </div>
      <hr />
      <div className="flex justify-center">
        <DateRange
          showDateDisplay={false}
          rangeColors={["#F43F5E"]}
          // editableDateInputs={true}
          onChange={(item) => {
            console.log(item),
              setState([
                {
                  startDate: new Date(room.availability.startDate),
                  endDate: new Date(room.availability.endDate),
                  key: "selection",
                },
              ]);
          }}
          moveRangeOnFirstSelection={false}
          ranges={state}
        />
      </div>
      <hr />
      <div className="p-4">
        <Button
          disabled={room?.booked === true}
          onClick={() => setIsOpen(true)}
          label={"Reserve"}
        />
      </div>
      <BookingModal
        isOpen={isOpen}
        closeModal={closeModal}
        bookingInfo={{
          ...room,
          availability: state[0],
          price: totalPrice,
          guest: {
            name: user?.displayName,
            email: user?.email,
            image: user?.image,
          },
        }}
      />
      <hr />
      <div className="p-4 flex items-center justify-between font-semibold text-lg">
        <div>Total</div>
        <div>${totalPrice}</div>
      </div>
    </div>
  );
};

RoomReservation.propTypes = {
  room: PropTypes.object,
};

export default RoomReservation;
