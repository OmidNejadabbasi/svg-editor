### State management approach: I use services for global state management kind of like Redux pattern and for state variables i try to always use signals instead of RxJs subject mostly because I am more comfortable with signals.

### How i used AI in this project
 - Create an implementation guide using AI
 - Use ai to implement SvgCanvasService.loadSvgText function
 - Use ai to enhance SvgCanvasService.selectAt function so it handles all cases
 - Use ai to write indexDeviceElements in SvgCanvasService
 - Use ai to help integrating my implemented preview-service to svg-canvas.service and other parts of the app
 - Write the expandable part of device items in device list using ai
 - Write export svg function with ai 

### Sterategy for preview mode: We fetch all of the devices in each interval and try to find those that are in the svg and set their color based on status. Maybe we can use json-server "in" operator to fetch only the devices that are in the svg since we already index them. in both cases we will have an algorithm of O(m*n) with m being the number of devices in the svg and n being number of all devices in the devices.json file. Unless we use a Set to index the devices in the svg and matching them will bu faster.
