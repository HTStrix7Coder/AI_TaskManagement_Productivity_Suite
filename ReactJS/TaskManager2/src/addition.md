   * Installed `react-toastify`: This library is now a dependency in your project.
   * Added Imports: I've added the necessary imports for react-toastify and its CSS file.
   * WebSocket Connection: I've added a useEffect hook that establishes a WebSocket connection when the component mounts. It listens for incoming messages and displays them as toast notifications.
   * State Management: I've added a ws ref to hold the WebSocket instance.
   * Removed Old Notification Logic: I've removed the old, client-side notification logic from the handleAddTaskSubmit and the "Close Task" button's onClick handler.
   * Updated Notification Display: The notification bell now displays the number of unread messages from the WebSocket, and the dropdown displays the messages themselves.
   * Added `ToastContainer`: I've added the ToastContainer component to your main div so that toast notifications can be displayed.