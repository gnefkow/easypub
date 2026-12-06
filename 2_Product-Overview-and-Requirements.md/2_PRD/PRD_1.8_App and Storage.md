

## **App**
...electron.


## **File Storage**
Our app takes the approach that files should be copied to a tucked away location on a user's machine when the user begins work. We do this for a few reasons:
- **Copies mean we're not touching original files.** We don't want to move files from where users have stored them—this could be confusing to the user and may make it feel like somethings has been deleted or lost. It is also possible that a bug in our system corrupts or makes a caustic edit to a file (or that a user makes an edit that they regret). This way, the user can always return to the original file. 
- **Predictability in the interface.** For a good UX, our interface needs to "remember" where files are. Tucking away the folder means the app has a stable place to look for things. 
- **On their machine, not the cloud.** It is not in Sepia's scope to support online or cloud actions. For better usability, users' ook projects are held locally. 

Specifically, files are kept in the user's `~/Library` folder (on Mac) which is hidden by default, only technical users will be able to locate it.

**From a UX perspective, users import in, and export out their books from the app.** This supports the mental model that a book is imported, they work on the book "in the app" until it is ready for publishing, then it is **exported** to an easier place for the user to find on their machine.

In the reader, **Save** updates the canonical `work.epub` in Application Support. **Export** writes a **copy** elsewhere via the system save dialog (Chromium File System Access API in dev; Electron dialog when packaged). Unsaved **queue** work must be saved before export from the reader (endnotes alone do not block export).

The benefit is the stability of having someting feel that it is "in the app." However, user expectations must be managed. If they "export" a version, then feel they need to re-import it, it will create duplicates in our system that we'll need to deal with. *This is design debt that we'll need to deal with.*

