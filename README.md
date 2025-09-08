# SK CourseBot Monitor

A real-time monitoring dashboard for the SK CourseBot API endpoint. This GitHub Pages site pings the API every 5 minutes and provides visual status updates.

## Features

- ✅ **Real-time monitoring** - Checks API status every 5 minutes
- 📊 **Visual dashboard** - Clean, modern interface with status indicators
- 📈 **Metrics tracking** - Response times, uptime percentage, and logs
- 🎛️ **Manual controls** - Force check and pause/resume monitoring
- 📱 **Responsive design** - Works on desktop and mobile devices

## API Endpoint

The dashboard monitors: `https://sk-coursetutor-chatbot-2ruyhoabhq-ue.a.run.app`

## How it Works

1. **Client-side monitoring**: JavaScript runs in the browser to ping the API
2. **5-minute intervals**: Automatic checks every 5 minutes when page is open
3. **Status indicators**: Green (online), red (offline), orange (checking)
4. **Logging**: Keeps track of recent checks and response times

## Important Notes

⚠️ **CORS Requirements**: Your API endpoint must allow cross-origin requests from your GitHub Pages domain for this to work properly.

⚠️ **Browser-dependent**: Monitoring only works when someone has the webpage open in their browser.

## Deployment to GitHub Pages

1. Create a new repository on GitHub
2. Upload these files to the repository
3. Enable GitHub Pages in repository settings
4. Select "Deploy from a branch" and choose `main` branch

## Files

- `index.html` - Main dashboard page
- `style.css` - Styling and responsive design
- `script.js` - Monitoring logic and API calls
- `README.md` - This documentation

## Local Development

Simply open `index.html` in a web browser to test locally.

## Customization

You can modify the monitoring interval by changing the `checkInterval` value in `script.js`:

```javascript
this.checkInterval = 5 * 60 * 1000; // 5 minutes in milliseconds
```
