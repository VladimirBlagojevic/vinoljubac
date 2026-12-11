import { BrowserRouter, Route, Routes } from "react-router-dom";

import { ListPage } from "@/pages/ListPage";
import { WinePage } from "@/pages/WinePage";
import { TastingProvider } from "@/tasting-context";
import { EventProvider, useEvent } from "@/event-context";

export default function App() {
  return (
    <BrowserRouter>
      <EventProvider>
        <SalonRoutes />
      </EventProvider>
    </BrowserRouter>
  );
}

function SalonRoutes() {
  const { event } = useEvent();
  return (
    <TastingProvider key={event.id} event={event}>
      <Routes>
        <Route path="/" element={<ListPage />} />
        <Route path="/vino/:id" element={<WinePage />} />
      </Routes>
    </TastingProvider>
  );
}
