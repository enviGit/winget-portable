const FALLBACK_LANGUAGE = "en";
const LANGUAGE_KEY = "appLang";

const translations = {
  en: {
    title: "Update Apps",
    description:
      "Finds newer versions of your installed software and updates it with winget.",
    scanBtn: "Scan for updates",
    updateSelectedBtn: "Update selected ({count})",
    stopBtn: "Stop after current",
    searchPlaceholder: "Search apps...",
    colName: "Name",
    colCurrent: "Current",
    colNew: "New",
    colStatus: "Status",
    consoleClear: "Clear console",
    consoleMinimize: "Minimize",
    consoleMaximize: "Maximize",
    ready: "Ready to go...",
    scanning: "Scanning system for updates...",
    scanFinished: "Scan finished. Choose the apps you want to update.",
    noUpdates: "No updates found.",
    updating: "Updating selected apps...",
    verifying: "Checking installed versions...",
    stopping: "Stopping after the current app...",
    summary: "Done. Updated: {updated}, failed: {failed}, unconfirmed: {unverified}.",
    error: "Error",
    "status.queued": "Queued",
    "status.updating": "Updating...",
    "status.updated": "Updated",
    "status.failed": "Failed",
    "status.unverified": "Unconfirmed",
    unverifiedHint:
      "The installer reported success, but winget still sees the old version. Restart the app or Windows and scan again.",
    "progress.refreshingSources": "Refreshing winget sources and trying again",
    "progress.retryingWithoutSilent":
      "Silent installation failed, trying winget's default mode",
    "progress.uninstalling": "Uninstalling the current version",
    "progress.installing": "Installing the new version",
    "reason.standardUserRequired":
      "This app cannot be updated with administrator rights. Start Winget Portable normally and try again.",
    "reason.adminRequired":
      "This update needs administrator rights. Use the shield button to restart as administrator.",
    "reason.incompatibleInstaller":
      "The new version uses a different type of installer, so winget cannot update this copy. Reinstalling the app fixes it.",
    "reason.notApplicable":
      "Winget has no update that fits this installation. The app may already be up to date, or it may need to be reinstalled.",
    "reason.hashMismatch":
      "The downloaded file does not match the winget catalog. The publisher usually released a newer build, so try again in a few hours.",
    "reason.downloadFailed":
      "The installer could not be downloaded. Check your connection and try again.",
    "reason.inUse": "The app is running. Close it, including its tray icon, and try again.",
    "reason.installerBusy":
      "Another installation is in progress. Wait for it to finish and try again.",
    "reason.rebootRequired": "Windows must be restarted before this update can be installed.",
    "reason.diskFull": "There is not enough disk space.",
    "reason.agreementsRequired":
      "The package agreements were not accepted. Turn on automatic acceptance in Settings.",
    "reason.pinned": "The app is pinned to its current version. Unpin it to update.",
    "reason.blockedByPolicy": "Your organization's policy blocks this installation.",
    "reason.cancelled": "The installation was cancelled.",
    "reason.notFound": "Winget could not find this app.",
    "reason.sourceUnavailable":
      "The winget source is unavailable. Check your connection and try again.",
    "reason.installerFailed":
      "The app's installer reported an error. Close the app and try again. Details are in the console.",
    "reason.wingetMissing":
      "Winget was not found. Install \"App Installer\" from the Microsoft Store.",
    "reason.wingetCrashed": "Winget crashed on launch. Close other winget windows and try again. If that does not help, update \"App Installer\" in the Microsoft Store.",
    "reason.unknown": "Winget reported an unexpected error.",
    reinstallBtn: "Reinstall",
    reinstallTitle: "Reinstall {name}?",
    reinstallMessage:
      "The current version will be uninstalled first, then the new one installed. Close the app beforehand. Some apps delete their settings or sign you out when uninstalled.",
    pinApp: "Pin this version",
    unpinApp: "Unpin",
    ignoreApp: "Ignore this app",
    tipPin:
      "Winget skips pinned apps until you unpin them. Manage them in the dashboard.",
    tipReinstall:
      "Uninstalls the app and installs the new version. Useful when a regular update keeps failing.",
    tipIgnore:
      "Hides this app from future scans. Manage ignored apps in the dashboard.",
    addedToIgnored: "{name} added to ignored apps",
    settingsTitle: "Settings",
    themeTitle: "Toggle theme",
    dashboardTitle: "Dashboard",
    restartAsAdmin: "Restart as administrator",
    restartAsAdminMessage:
      "Windows will ask for permission once instead of for every app. Some apps, such as Spotify, cannot be updated in this mode.",
    restartAsAdminFailed: "Could not restart as administrator",
    restartBtn: "Restart",
    runningAsAdmin: "Running as administrator",
    cancelBtn: "Cancel",
    closeBtn: "Close",
    sectionGeneral: "General",
    sectionScanning: "Scanning and updating",
    sectionSystem: "Application",
    lang: "Language",
    autoAccept: "Accept agreements and install silently",
    includeUnknown: "Show apps with unknown versions",
    includePinned: "Show pinned apps",
    accentColor: "Accent color",
    resetAccent: "Restore default",
    reduceMotion: "Reduce motion",
    startupCheck: "Update Winget Portable automatically",
    tipAutoAccept:
      "Accepts package agreements and runs installers without windows. When off, packages that require an agreement will fail.",
    tipUnknown:
      "Lists apps whose installed version winget cannot read. They may appear again after a successful update.",
    tipPinned: "Includes apps you pinned to a specific version in scan results.",
    tipMotion: "Turns off animations and background blur.",
    tipStartup: "Downloads a newer release from GitHub at launch. It is used from the next start of the program.",
    checkAppUpdate: "Check for a new version",
    downloadUpdate: "Open download page",
    checking: "Checking...",
    updateAvailable: "Version {version} is available.",
    installAppUpdate: "Update now",
    downloadingUpdate: "Downloading version {version}: {percent}%",
    updateInstalled: "Version {version} is ready. Restart the program to use it.",
    updateInstallFailed: "Could not install version {version}. Download it manually.",
    restartFailed: "Could not restart. Close and open the program yourself.",
    waitForUpdates: "Wait until the current task finishes.",
    upToDate: "You are on the latest version.",
    updateCheckFailed: "Could not check for a new version.",
    tabStats: "Statistics",
    tabIgnored: "Ignored",
    tabPinned: "Pinned",
    descStats: "Your Winget Portable activity since the first launch.",
    descIgnored: "These apps are hidden from scan results.",
    descPinned: "Winget does not update these apps until you unpin them.",
    statTotalPackages: "Updates installed",
    statUniqueApps: "Different apps",
    statMostUpdated: "Most updated",
    statDaysActive: "Days since first use",
    statTotalScans: "Scans",
    statAppRuns: "Launches",
    listIsEmpty: "List is empty",
    removeFromBlacklist: "Stop ignoring",
    loadingPins: "Loading...",
    noPinnedApps: "No pinned apps",
    errorLoadingPins: "Could not load pinned apps",
    unpinTitle: "Unpin",
    unpinFailed: "Could not unpin the app",
  },
  pl: {
    title: "Aktualizacje programów",
    description:
      "Znajduje nowsze wersje zainstalowanych programów i aktualizuje je przez winget.",
    scanBtn: "Szukaj aktualizacji",
    updateSelectedBtn: "Aktualizuj zaznaczone ({count})",
    stopBtn: "Zatrzymaj po bieżącym",
    searchPlaceholder: "Szukaj programu...",
    colName: "Nazwa",
    colCurrent: "Obecna",
    colNew: "Nowa",
    colStatus: "Stan",
    consoleClear: "Wyczyść konsolę",
    consoleMinimize: "Minimalizuj",
    consoleMaximize: "Maksymalizuj",
    ready: "Gotowy do pracy...",
    scanning: "Szukam aktualizacji...",
    scanFinished: "Skanowanie zakończone. Wybierz programy do aktualizacji.",
    noUpdates: "Nie znaleziono aktualizacji.",
    updating: "Aktualizuję zaznaczone programy...",
    verifying: "Sprawdzam zainstalowane wersje...",
    stopping: "Zatrzymam się po bieżącym programie...",
    summary:
      "Koniec. Zaktualizowane: {updated}, nieudane: {failed}, niepotwierdzone: {unverified}.",
    error: "Błąd",
    "status.queued": "W kolejce",
    "status.updating": "Aktualizacja...",
    "status.updated": "Zaktualizowano",
    "status.failed": "Błąd",
    "status.unverified": "Niepotwierdzone",
    unverifiedHint:
      "Instalator zgłosił sukces, ale winget nadal widzi starą wersję. Uruchom ponownie program lub Windows i przeskanuj jeszcze raz.",
    "progress.refreshingSources": "Odświeżam źródła winget i próbuję ponownie",
    "progress.retryingWithoutSilent":
      "Cicha instalacja się nie udała, próbuję w domyślnym trybie winget",
    "progress.uninstalling": "Odinstalowuję obecną wersję",
    "progress.installing": "Instaluję nową wersję",
    "reason.standardUserRequired":
      "Tego programu nie da się zaktualizować z uprawnieniami administratora. Uruchom Winget Portable normalnie i spróbuj ponownie.",
    "reason.adminRequired":
      "Ta aktualizacja wymaga uprawnień administratora. Użyj przycisku z tarczą, aby uruchomić program ponownie jako administrator.",
    "reason.incompatibleInstaller":
      "Nowa wersja używa innego rodzaju instalatora, więc winget nie zaktualizuje tej kopii. Pomoże zainstalowanie programu od nowa.",
    "reason.notApplicable":
      "Winget nie ma aktualizacji pasującej do tej instalacji. Program może być już aktualny albo wymaga zainstalowania od nowa.",
    "reason.hashMismatch":
      "Pobrany plik nie zgadza się z katalogiem winget. Zwykle oznacza to, że producent wydał już nowszą wersję. Spróbuj za kilka godzin.",
    "reason.downloadFailed":
      "Nie udało się pobrać instalatora. Sprawdź połączenie i spróbuj ponownie.",
    "reason.inUse":
      "Program jest uruchomiony. Zamknij go, także w zasobniku obok zegara, i spróbuj ponownie.",
    "reason.installerBusy":
      "Trwa inna instalacja. Poczekaj, aż się skończy, i spróbuj ponownie.",
    "reason.rebootRequired":
      "Przed tą aktualizacją trzeba ponownie uruchomić Windows.",
    "reason.diskFull": "Za mało miejsca na dysku.",
    "reason.agreementsRequired":
      "Umowy pakietu nie zostały zaakceptowane. Włącz automatyczną akceptację w ustawieniach.",
    "reason.pinned":
      "Program jest przypięty do obecnej wersji. Odepnij go, aby go zaktualizować.",
    "reason.blockedByPolicy": "Zasady Twojej organizacji blokują tę instalację.",
    "reason.cancelled": "Instalacja została anulowana.",
    "reason.notFound": "Winget nie znalazł tego programu.",
    "reason.sourceUnavailable":
      "Źródło winget jest niedostępne. Sprawdź połączenie i spróbuj ponownie.",
    "reason.installerFailed":
      "Instalator programu zgłosił błąd. Zamknij program i spróbuj ponownie. Szczegóły są w konsoli.",
    "reason.wingetMissing":
      "Nie znaleziono winget. Zainstaluj „Instalator aplikacji” ze sklepu Microsoft Store.",
    "reason.wingetCrashed": "Winget przerwał pracę przy uruchamianiu. Zamknij inne okna winget i spróbuj ponownie. Jeśli to nie pomoże, zaktualizuj „Instalator aplikacji” w sklepie Microsoft Store.",
    "reason.unknown": "Winget zgłosił nieoczekiwany błąd.",
    reinstallBtn: "Zainstaluj od nowa",
    reinstallTitle: "Zainstalować {name} od nowa?",
    reinstallMessage:
      "Najpierw obecna wersja zostanie odinstalowana, a potem zainstaluje się nowa. Zamknij wcześniej ten program. Niektóre programy przy odinstalowaniu usuwają ustawienia lub wylogowują z konta.",
    pinApp: "Przypnij tę wersję",
    unpinApp: "Odepnij",
    ignoreApp: "Ignoruj ten program",
    tipPin:
      "Winget pomija przypięte programy, dopóki ich nie odepniesz. Listę znajdziesz w panelu.",
    tipReinstall:
      "Odinstalowuje program i instaluje nową wersję. Przydatne, gdy zwykła aktualizacja ciągle się nie udaje.",
    tipIgnore:
      "Ukrywa program w kolejnych skanowaniach. Listę ignorowanych znajdziesz w panelu.",
    addedToIgnored: "Dodano do ignorowanych: {name}",
    settingsTitle: "Ustawienia",
    themeTitle: "Zmień motyw",
    dashboardTitle: "Panel",
    restartAsAdmin: "Uruchom ponownie jako administrator",
    restartAsAdminMessage:
      "Windows zapyta o zgodę raz, a nie przy każdym programie. Niektórych programów, np. Spotify, nie da się w tym trybie zaktualizować.",
    restartAsAdminFailed: "Nie udało się uruchomić jako administrator",
    restartBtn: "Uruchom ponownie",
    runningAsAdmin: "Działa jako administrator",
    cancelBtn: "Anuluj",
    closeBtn: "Zamknij",
    sectionGeneral: "Ogólne",
    sectionScanning: "Skanowanie i aktualizacje",
    sectionSystem: "Aplikacja",
    lang: "Język",
    autoAccept: "Akceptuj umowy i instaluj w tle",
    includeUnknown: "Pokazuj programy o nieznanej wersji",
    includePinned: "Pokazuj przypięte programy",
    accentColor: "Kolor akcentu",
    resetAccent: "Przywróć domyślny",
    reduceMotion: "Ogranicz animacje",
    startupCheck: "Aktualizuj Winget Portable automatycznie",
    tipAutoAccept:
      "Akceptuje umowy pakietów i uruchamia instalatory bez okien. Po wyłączeniu pakiety wymagające zgody zakończą się błędem.",
    tipUnknown:
      "Pokazuje programy, których zainstalowanej wersji winget nie potrafi odczytać. Mogą wracać na listę mimo udanej aktualizacji.",
    tipPinned: "Dodaje do wyników programy przypięte do konkretnej wersji.",
    tipMotion: "Wyłącza animacje i rozmycie tła.",
    tipStartup: "Przy uruchomieniu pobiera z GitHuba nowsze wydanie. Zacznie ono działać po ponownym uruchomieniu programu.",
    checkAppUpdate: "Sprawdź nową wersję",
    downloadUpdate: "Otwórz stronę pobierania",
    checking: "Sprawdzam...",
    updateAvailable: "Dostępna jest wersja {version}.",
    installAppUpdate: "Zaktualizuj teraz",
    downloadingUpdate: "Pobieram wersję {version}: {percent}%",
    updateInstalled: "Wersja {version} jest gotowa. Uruchom program ponownie, aby z niej korzystać.",
    updateInstallFailed: "Nie udało się zainstalować wersji {version}. Pobierz ją ręcznie.",
    restartFailed: "Nie udało się uruchomić ponownie. Zamknij i otwórz program samodzielnie.",
    waitForUpdates: "Poczekaj na zakończenie bieżącego zadania.",
    upToDate: "Masz najnowszą wersję.",
    updateCheckFailed: "Nie udało się sprawdzić nowej wersji.",
    tabStats: "Statystyki",
    tabIgnored: "Ignorowane",
    tabPinned: "Przypięte",
    descStats: "Twoja aktywność w Winget Portable od pierwszego uruchomienia.",
    descIgnored: "Te programy są ukryte w wynikach skanowania.",
    descPinned: "Winget nie aktualizuje tych programów, dopóki ich nie odepniesz.",
    statTotalPackages: "Aktualizacje",
    statUniqueApps: "Różne programy",
    statMostUpdated: "Najczęściej",
    statDaysActive: "Dni od startu",
    statTotalScans: "Skanowania",
    statAppRuns: "Uruchomienia",
    listIsEmpty: "Lista jest pusta",
    removeFromBlacklist: "Przestań ignorować",
    loadingPins: "Ładowanie...",
    noPinnedApps: "Brak przypiętych programów",
    errorLoadingPins: "Nie udało się wczytać przypiętych programów",
    unpinTitle: "Odepnij",
    unpinFailed: "Nie udało się odpiąć programu",
  },
  es: {
    title: "Actualizar aplicaciones",
    description:
      "Busca versiones nuevas del software instalado y lo actualiza con winget.",
    scanBtn: "Buscar actualizaciones",
    updateSelectedBtn: "Actualizar selección ({count})",
    stopBtn: "Detener tras la actual",
    searchPlaceholder: "Buscar aplicaciones...",
    colName: "Nombre",
    colCurrent: "Actual",
    colNew: "Nueva",
    colStatus: "Estado",
    consoleClear: "Limpiar consola",
    consoleMinimize: "Minimizar",
    consoleMaximize: "Maximizar",
    ready: "Listo para empezar...",
    scanning: "Buscando actualizaciones...",
    scanFinished: "Búsqueda terminada. Elige las aplicaciones que quieres actualizar.",
    noUpdates: "No se encontraron actualizaciones.",
    updating: "Actualizando las aplicaciones seleccionadas...",
    verifying: "Comprobando las versiones instaladas...",
    stopping: "Se detendrá después de la aplicación actual...",
    summary:
      "Listo. Actualizadas: {updated}, con error: {failed}, sin confirmar: {unverified}.",
    error: "Error",
    "status.queued": "En cola",
    "status.updating": "Actualizando...",
    "status.updated": "Actualizada",
    "status.failed": "Error",
    "status.unverified": "Sin confirmar",
    unverifiedHint:
      "El instalador indicó éxito, pero winget sigue viendo la versión anterior. Reinicia la aplicación o Windows y vuelve a buscar.",
    "progress.refreshingSources":
      "Actualizando los orígenes de winget y reintentando",
    "progress.retryingWithoutSilent":
      "La instalación silenciosa falló; probando el modo predeterminado de winget",
    "progress.uninstalling": "Desinstalando la versión actual",
    "progress.installing": "Instalando la versión nueva",
    "reason.standardUserRequired":
      "Esta aplicación no se puede actualizar con permisos de administrador. Abre Winget Portable de forma normal e inténtalo de nuevo.",
    "reason.adminRequired":
      "Esta actualización necesita permisos de administrador. Usa el botón del escudo para reiniciar como administrador.",
    "reason.incompatibleInstaller":
      "La versión nueva usa otro tipo de instalador y winget no puede actualizar esta copia. Reinstalar la aplicación lo soluciona.",
    "reason.notApplicable":
      "Winget no tiene una actualización adecuada para esta instalación. Puede que ya esté al día o que haya que reinstalarla.",
    "reason.hashMismatch":
      "El archivo descargado no coincide con el catálogo de winget. Normalmente el editor ya publicó otra versión; inténtalo en unas horas.",
    "reason.downloadFailed":
      "No se pudo descargar el instalador. Comprueba la conexión e inténtalo de nuevo.",
    "reason.inUse":
      "La aplicación está abierta. Ciérrala, también en la bandeja del sistema, e inténtalo de nuevo.",
    "reason.installerBusy":
      "Hay otra instalación en curso. Espera a que termine e inténtalo de nuevo.",
    "reason.rebootRequired":
      "Hay que reiniciar Windows antes de instalar esta actualización.",
    "reason.diskFull": "No hay suficiente espacio en disco.",
    "reason.agreementsRequired":
      "No se aceptaron los acuerdos del paquete. Activa la aceptación automática en Ajustes.",
    "reason.pinned":
      "La aplicación está anclada a su versión actual. Desánclala para actualizarla.",
    "reason.blockedByPolicy":
      "La política de tu organización bloquea esta instalación.",
    "reason.cancelled": "La instalación se canceló.",
    "reason.notFound": "Winget no encontró esta aplicación.",
    "reason.sourceUnavailable":
      "El origen de winget no está disponible. Comprueba la conexión e inténtalo de nuevo.",
    "reason.installerFailed":
      "El instalador de la aplicación indicó un error. Cierra la aplicación e inténtalo de nuevo. Los detalles están en la consola.",
    "reason.wingetMissing":
      "No se encontró winget. Instala «Instalador de aplicación» desde Microsoft Store.",
    "reason.wingetCrashed": "Winget falló al iniciarse. Cierra otras ventanas de winget e inténtalo de nuevo. Si no ayuda, actualiza «Instalador de aplicación» en Microsoft Store.",
    "reason.unknown": "Winget indicó un error inesperado.",
    reinstallBtn: "Reinstalar",
    reinstallTitle: "¿Reinstalar {name}?",
    reinstallMessage:
      "Primero se desinstalará la versión actual y después se instalará la nueva. Cierra antes la aplicación. Algunas aplicaciones borran sus ajustes o cierran la sesión al desinstalarse.",
    pinApp: "Anclar esta versión",
    unpinApp: "Desanclar",
    ignoreApp: "Ignorar esta aplicación",
    tipPin:
      "Winget omite las aplicaciones ancladas hasta que las desancles. Adminístralas en el panel.",
    tipReinstall:
      "Desinstala la aplicación e instala la versión nueva. Útil cuando la actualización normal falla siempre.",
    tipIgnore:
      "Oculta esta aplicación en futuras búsquedas. Administra las ignoradas en el panel.",
    addedToIgnored: "{name} se añadió a las ignoradas",
    settingsTitle: "Ajustes",
    themeTitle: "Cambiar tema",
    dashboardTitle: "Panel",
    restartAsAdmin: "Reiniciar como administrador",
    restartAsAdminMessage:
      "Windows pedirá permiso una sola vez en lugar de hacerlo por cada aplicación. Algunas, como Spotify, no se pueden actualizar en este modo.",
    restartAsAdminFailed: "No se pudo reiniciar como administrador",
    restartBtn: "Reiniciar",
    runningAsAdmin: "En ejecución como administrador",
    cancelBtn: "Cancelar",
    closeBtn: "Cerrar",
    sectionGeneral: "General",
    sectionScanning: "Búsqueda y actualización",
    sectionSystem: "Aplicación",
    lang: "Idioma",
    autoAccept: "Aceptar acuerdos e instalar en silencio",
    includeUnknown: "Mostrar versiones desconocidas",
    includePinned: "Mostrar aplicaciones ancladas",
    accentColor: "Color de acento",
    resetAccent: "Restablecer",
    reduceMotion: "Reducir movimiento",
    startupCheck: "Actualizar Winget Portable automáticamente",
    tipAutoAccept:
      "Acepta los acuerdos y ejecuta los instaladores sin ventanas. Si se desactiva, fallarán los paquetes que exigen un acuerdo.",
    tipUnknown:
      "Muestra aplicaciones cuya versión instalada winget no puede leer. Pueden volver a aparecer tras actualizarse.",
    tipPinned:
      "Incluye en los resultados las aplicaciones ancladas a una versión concreta.",
    tipMotion: "Desactiva las animaciones y el desenfoque del fondo.",
    tipStartup: "Al iniciar descarga de GitHub la versión más reciente. Se usará la próxima vez que abras el programa.",
    checkAppUpdate: "Buscar una versión nueva",
    downloadUpdate: "Abrir página de descarga",
    checking: "Buscando...",
    updateAvailable: "La versión {version} está disponible.",
    installAppUpdate: "Actualizar ahora",
    downloadingUpdate: "Descargando la versión {version}: {percent}%",
    updateInstalled: "La versión {version} está lista. Reinicia el programa para usarla.",
    updateInstallFailed: "No se pudo instalar la versión {version}. Descárgala manualmente.",
    restartFailed: "No se pudo reiniciar. Cierra y abre el programa manualmente.",
    waitForUpdates: "Espera a que termine la tarea actual.",
    upToDate: "Tienes la última versión.",
    updateCheckFailed: "No se pudo buscar una versión nueva.",
    tabStats: "Estadísticas",
    tabIgnored: "Ignoradas",
    tabPinned: "Ancladas",
    descStats: "Tu actividad en Winget Portable desde el primer inicio.",
    descIgnored: "Estas aplicaciones no aparecen en los resultados.",
    descPinned: "Winget no actualiza estas aplicaciones hasta que las desancles.",
    statTotalPackages: "Actualizaciones",
    statUniqueApps: "Apps distintas",
    statMostUpdated: "Más actualizada",
    statDaysActive: "Días desde el inicio",
    statTotalScans: "Búsquedas",
    statAppRuns: "Inicios",
    listIsEmpty: "La lista está vacía",
    removeFromBlacklist: "Dejar de ignorar",
    loadingPins: "Cargando...",
    noPinnedApps: "No hay aplicaciones ancladas",
    errorLoadingPins: "No se pudieron cargar las aplicaciones ancladas",
    unpinTitle: "Desanclar",
    unpinFailed: "No se pudo desanclar la aplicación",
  },
  de: {
    title: "Apps aktualisieren",
    description:
      "Findet neuere Versionen Ihrer installierten Software und aktualisiert sie mit winget.",
    scanBtn: "Nach Updates suchen",
    updateSelectedBtn: "Auswahl aktualisieren ({count})",
    stopBtn: "Nach aktueller App anhalten",
    searchPlaceholder: "Apps suchen...",
    colName: "Name",
    colCurrent: "Aktuell",
    colNew: "Neu",
    colStatus: "Status",
    consoleClear: "Konsole leeren",
    consoleMinimize: "Minimieren",
    consoleMaximize: "Maximieren",
    ready: "Bereit...",
    scanning: "Suche nach Updates...",
    scanFinished: "Suche abgeschlossen. Wählen Sie die Apps aus, die aktualisiert werden sollen.",
    noUpdates: "Keine Updates gefunden.",
    updating: "Ausgewählte Apps werden aktualisiert...",
    verifying: "Installierte Versionen werden geprüft...",
    stopping: "Wird nach der aktuellen App angehalten...",
    summary:
      "Fertig. Aktualisiert: {updated}, fehlgeschlagen: {failed}, unbestätigt: {unverified}.",
    error: "Fehler",
    "status.queued": "Wartet",
    "status.updating": "Läuft...",
    "status.updated": "Aktualisiert",
    "status.failed": "Fehlgeschlagen",
    "status.unverified": "Unbestätigt",
    unverifiedHint:
      "Der Installer meldete Erfolg, aber winget sieht noch die alte Version. Starten Sie die App oder Windows neu und suchen Sie erneut.",
    "progress.refreshingSources":
      "winget-Quellen werden aktualisiert, neuer Versuch folgt",
    "progress.retryingWithoutSilent":
      "Stille Installation fehlgeschlagen, Versuch im Standardmodus von winget",
    "progress.uninstalling": "Aktuelle Version wird deinstalliert",
    "progress.installing": "Neue Version wird installiert",
    "reason.standardUserRequired":
      "Diese App lässt sich nicht mit Administratorrechten aktualisieren. Starten Sie Winget Portable normal und versuchen Sie es erneut.",
    "reason.adminRequired":
      "Dieses Update benötigt Administratorrechte. Starten Sie über die Schild-Schaltfläche als Administrator neu.",
    "reason.incompatibleInstaller":
      "Die neue Version verwendet einen anderen Installertyp, daher kann winget diese Kopie nicht aktualisieren. Eine Neuinstallation behebt das.",
    "reason.notApplicable":
      "Winget hat kein passendes Update für diese Installation. Die App ist eventuell schon aktuell oder muss neu installiert werden.",
    "reason.hashMismatch":
      "Die heruntergeladene Datei passt nicht zum winget-Katalog. Meist hat der Hersteller schon eine neuere Version veröffentlicht. Versuchen Sie es in einigen Stunden erneut.",
    "reason.downloadFailed":
      "Der Installer konnte nicht heruntergeladen werden. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    "reason.inUse":
      "Die App läuft noch. Schließen Sie sie, auch im Infobereich, und versuchen Sie es erneut.",
    "reason.installerBusy":
      "Eine andere Installation läuft. Warten Sie, bis sie fertig ist, und versuchen Sie es erneut.",
    "reason.rebootRequired":
      "Windows muss neu gestartet werden, bevor dieses Update installiert werden kann.",
    "reason.diskFull": "Nicht genügend Speicherplatz.",
    "reason.agreementsRequired":
      "Die Paketvereinbarungen wurden nicht akzeptiert. Aktivieren Sie die automatische Zustimmung in den Einstellungen.",
    "reason.pinned":
      "Die App ist an ihre aktuelle Version angeheftet. Lösen Sie sie, um sie zu aktualisieren.",
    "reason.blockedByPolicy":
      "Die Richtlinien Ihrer Organisation blockieren diese Installation.",
    "reason.cancelled": "Die Installation wurde abgebrochen.",
    "reason.notFound": "Winget konnte diese App nicht finden.",
    "reason.sourceUnavailable":
      "Die winget-Quelle ist nicht verfügbar. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    "reason.installerFailed":
      "Der Installer der App meldete einen Fehler. Schließen Sie die App und versuchen Sie es erneut. Details stehen in der Konsole.",
    "reason.wingetMissing":
      "Winget wurde nicht gefunden. Installieren Sie den „App-Installer“ aus dem Microsoft Store.",
    "reason.wingetCrashed": "Winget ist beim Start abgestürzt. Schließen Sie andere Winget-Fenster und versuchen Sie es erneut. Hilft das nicht, aktualisieren Sie den „App-Installer“ im Microsoft Store.",
    "reason.unknown": "Winget meldete einen unerwarteten Fehler.",
    reinstallBtn: "Neu installieren",
    reinstallTitle: "{name} neu installieren?",
    reinstallMessage:
      "Zuerst wird die aktuelle Version deinstalliert, danach die neue installiert. Schließen Sie die App vorher. Manche Apps löschen beim Deinstallieren ihre Einstellungen oder melden Sie ab.",
    pinApp: "Diese Version anheften",
    unpinApp: "Lösen",
    ignoreApp: "Diese App ignorieren",
    tipPin:
      "Winget überspringt angeheftete Apps, bis Sie sie lösen. Die Liste finden Sie im Dashboard.",
    tipReinstall:
      "Deinstalliert die App und installiert die neue Version. Hilfreich, wenn das normale Update immer wieder fehlschlägt.",
    tipIgnore:
      "Blendet diese App bei künftigen Suchen aus. Ignorierte Apps verwalten Sie im Dashboard.",
    addedToIgnored: "{name} wird jetzt ignoriert",
    settingsTitle: "Einstellungen",
    themeTitle: "Design wechseln",
    dashboardTitle: "Dashboard",
    restartAsAdmin: "Als Administrator neu starten",
    restartAsAdminMessage:
      "Windows fragt dann einmal nach der Erlaubnis statt bei jeder App. Manche Apps, etwa Spotify, lassen sich in diesem Modus nicht aktualisieren.",
    restartAsAdminFailed: "Neustart als Administrator fehlgeschlagen",
    restartBtn: "Neu starten",
    runningAsAdmin: "Läuft als Administrator",
    cancelBtn: "Abbrechen",
    closeBtn: "Schließen",
    sectionGeneral: "Allgemein",
    sectionScanning: "Suche und Updates",
    sectionSystem: "Anwendung",
    lang: "Sprache",
    autoAccept: "Vereinbarungen annehmen, still installieren",
    includeUnknown: "Apps mit unbekannter Version zeigen",
    includePinned: "Angeheftete Apps zeigen",
    accentColor: "Akzentfarbe",
    resetAccent: "Standard wiederherstellen",
    reduceMotion: "Animationen reduzieren",
    startupCheck: "Winget Portable automatisch aktualisieren",
    tipAutoAccept:
      "Akzeptiert Paketvereinbarungen und führt Installer ohne Fenster aus. Ist dies aus, schlagen Pakete mit Vereinbarung fehl.",
    tipUnknown:
      "Zeigt Apps, deren installierte Version winget nicht lesen kann. Sie können nach einem erfolgreichen Update erneut erscheinen.",
    tipPinned: "Zeigt auch Apps, die an eine bestimmte Version angeheftet sind.",
    tipMotion: "Schaltet Animationen und Hintergrundunschärfe aus.",
    tipStartup: "Lädt beim Start eine neuere Version von GitHub herunter. Sie wird ab dem nächsten Programmstart verwendet.",
    checkAppUpdate: "Nach neuer Version suchen",
    downloadUpdate: "Downloadseite öffnen",
    checking: "Wird geprüft...",
    updateAvailable: "Version {version} ist verfügbar.",
    installAppUpdate: "Jetzt aktualisieren",
    downloadingUpdate: "Version {version} wird heruntergeladen: {percent} %",
    updateInstalled: "Version {version} ist bereit. Starten Sie das Programm neu, um sie zu verwenden.",
    updateInstallFailed: "Version {version} konnte nicht installiert werden. Laden Sie sie manuell herunter.",
    restartFailed: "Neustart fehlgeschlagen. Schließen und öffnen Sie das Programm selbst.",
    waitForUpdates: "Warten Sie, bis der aktuelle Vorgang abgeschlossen ist.",
    upToDate: "Sie haben die neueste Version.",
    updateCheckFailed: "Suche nach einer neuen Version fehlgeschlagen.",
    tabStats: "Statistik",
    tabIgnored: "Ignoriert",
    tabPinned: "Angeheftet",
    descStats: "Ihre Aktivität in Winget Portable seit dem ersten Start.",
    descIgnored: "Diese Apps werden in den Ergebnissen ausgeblendet.",
    descPinned: "Winget aktualisiert diese Apps erst, wenn Sie sie lösen.",
    statTotalPackages: "Updates",
    statUniqueApps: "Verschiedene Apps",
    statMostUpdated: "Am häufigsten",
    statDaysActive: "Tage seit dem Start",
    statTotalScans: "Suchläufe",
    statAppRuns: "Programmstarts",
    listIsEmpty: "Die Liste ist leer",
    removeFromBlacklist: "Nicht mehr ignorieren",
    loadingPins: "Wird geladen...",
    noPinnedApps: "Keine angehefteten Apps",
    errorLoadingPins: "Angeheftete Apps konnten nicht geladen werden",
    unpinTitle: "Lösen",
    unpinFailed: "Die App konnte nicht gelöst werden",
  },
  fr: {
    title: "Mettre à jour les applications",
    description:
      "Recherche les nouvelles versions de vos logiciels et les met à jour avec winget.",
    scanBtn: "Rechercher des mises à jour",
    updateSelectedBtn: "Mettre à jour la sélection ({count})",
    stopBtn: "Arrêter après celle-ci",
    searchPlaceholder: "Rechercher...",
    colName: "Nom",
    colCurrent: "Actuelle",
    colNew: "Nouvelle",
    colStatus: "État",
    consoleClear: "Effacer la console",
    consoleMinimize: "Réduire",
    consoleMaximize: "Agrandir",
    ready: "Prêt...",
    scanning: "Recherche de mises à jour...",
    scanFinished: "Recherche terminée. Choisissez les applications à mettre à jour.",
    noUpdates: "Aucune mise à jour trouvée.",
    updating: "Mise à jour des applications sélectionnées...",
    verifying: "Vérification des versions installées...",
    stopping: "Arrêt après l'application en cours...",
    summary:
      "Terminé. Mises à jour : {updated}, échecs : {failed}, non confirmées : {unverified}.",
    error: "Erreur",
    "status.queued": "En attente",
    "status.updating": "Mise à jour...",
    "status.updated": "À jour",
    "status.failed": "Échec",
    "status.unverified": "Non confirmée",
    unverifiedHint:
      "L'installateur a signalé une réussite, mais winget voit encore l'ancienne version. Redémarrez l'application ou Windows, puis relancez la recherche.",
    "progress.refreshingSources":
      "Actualisation des sources winget et nouvel essai",
    "progress.retryingWithoutSilent":
      "L'installation silencieuse a échoué, essai avec le mode par défaut de winget",
    "progress.uninstalling": "Désinstallation de la version actuelle",
    "progress.installing": "Installation de la nouvelle version",
    "reason.standardUserRequired":
      "Cette application ne peut pas être mise à jour avec les droits d'administrateur. Lancez Winget Portable normalement et réessayez.",
    "reason.adminRequired":
      "Cette mise à jour nécessite les droits d'administrateur. Utilisez le bouton bouclier pour redémarrer en tant qu'administrateur.",
    "reason.incompatibleInstaller":
      "La nouvelle version utilise un autre type d'installateur, winget ne peut donc pas mettre à jour cette copie. Une réinstallation résout le problème.",
    "reason.notApplicable":
      "Winget n'a pas de mise à jour adaptée à cette installation. L'application est peut-être déjà à jour ou doit être réinstallée.",
    "reason.hashMismatch":
      "Le fichier téléchargé ne correspond pas au catalogue winget. L'éditeur a sans doute publié une version plus récente, réessayez dans quelques heures.",
    "reason.downloadFailed":
      "Impossible de télécharger l'installateur. Vérifiez la connexion et réessayez.",
    "reason.inUse":
      "L'application est ouverte. Fermez-la, y compris dans la zone de notification, et réessayez.",
    "reason.installerBusy":
      "Une autre installation est en cours. Attendez qu'elle se termine et réessayez.",
    "reason.rebootRequired":
      "Windows doit être redémarré avant d'installer cette mise à jour.",
    "reason.diskFull": "Espace disque insuffisant.",
    "reason.agreementsRequired":
      "Les accords du paquet n'ont pas été acceptés. Activez l'acceptation automatique dans les paramètres.",
    "reason.pinned":
      "L'application est épinglée à sa version actuelle. Désépinglez-la pour la mettre à jour.",
    "reason.blockedByPolicy":
      "La stratégie de votre organisation bloque cette installation.",
    "reason.cancelled": "L'installation a été annulée.",
    "reason.notFound": "Winget n'a pas trouvé cette application.",
    "reason.sourceUnavailable":
      "La source winget est indisponible. Vérifiez la connexion et réessayez.",
    "reason.installerFailed":
      "L'installateur de l'application a signalé une erreur. Fermez l'application et réessayez. Les détails sont dans la console.",
    "reason.wingetMissing":
      "Winget est introuvable. Installez « Programme d'installation d'application » depuis le Microsoft Store.",
    "reason.wingetCrashed": "Winget a planté au lancement. Fermez les autres fenêtres winget et réessayez. Si cela ne suffit pas, mettez à jour « Programme d'installation d'application » dans le Microsoft Store.",
    "reason.unknown": "Winget a signalé une erreur inattendue.",
    reinstallBtn: "Réinstaller",
    reinstallTitle: "Réinstaller {name} ?",
    reinstallMessage:
      "La version actuelle sera d'abord désinstallée, puis la nouvelle installée. Fermez l'application au préalable. Certaines applications effacent leurs réglages ou vous déconnectent lors de la désinstallation.",
    pinApp: "Épingler cette version",
    unpinApp: "Désépingler",
    ignoreApp: "Ignorer cette application",
    tipPin:
      "Winget ignore les applications épinglées jusqu'à ce que vous les désépingliez. Gérez-les dans le tableau de bord.",
    tipReinstall:
      "Désinstalle l'application et installe la nouvelle version. Utile quand la mise à jour normale échoue sans cesse.",
    tipIgnore:
      "Masque cette application lors des prochaines recherches. Gérez les applications ignorées dans le tableau de bord.",
    addedToIgnored: "{name} est maintenant ignorée",
    settingsTitle: "Paramètres",
    themeTitle: "Changer de thème",
    dashboardTitle: "Tableau de bord",
    restartAsAdmin: "Redémarrer en tant qu'administrateur",
    restartAsAdminMessage:
      "Windows demandera l'autorisation une seule fois au lieu de la demander pour chaque application. Certaines, comme Spotify, ne peuvent pas être mises à jour dans ce mode.",
    restartAsAdminFailed: "Impossible de redémarrer en tant qu'administrateur",
    restartBtn: "Redémarrer",
    runningAsAdmin: "Exécuté en tant qu'administrateur",
    cancelBtn: "Annuler",
    closeBtn: "Fermer",
    sectionGeneral: "Général",
    sectionScanning: "Recherche et mises à jour",
    sectionSystem: "Application",
    lang: "Langue",
    autoAccept: "Accepter les accords, installer en silence",
    includeUnknown: "Afficher les versions inconnues",
    includePinned: "Afficher les applications épinglées",
    accentColor: "Couleur d'accent",
    resetAccent: "Rétablir",
    reduceMotion: "Réduire les animations",
    startupCheck: "Mettre à jour Winget Portable automatiquement",
    tipAutoAccept:
      "Accepte les accords et lance les installateurs sans fenêtre. Si l'option est désactivée, les paquets exigeant un accord échoueront.",
    tipUnknown:
      "Affiche les applications dont winget ne peut pas lire la version installée. Elles peuvent réapparaître après une mise à jour réussie.",
    tipPinned:
      "Inclut dans les résultats les applications épinglées à une version précise.",
    tipMotion: "Désactive les animations et le flou d'arrière-plan.",
    tipStartup: "Télécharge au lancement la version plus récente depuis GitHub. Elle sera utilisée au prochain démarrage du programme.",
    checkAppUpdate: "Chercher une nouvelle version",
    downloadUpdate: "Ouvrir la page de téléchargement",
    checking: "Vérification...",
    updateAvailable: "La version {version} est disponible.",
    installAppUpdate: "Mettre à jour maintenant",
    downloadingUpdate: "Téléchargement de la version {version} : {percent} %",
    updateInstalled: "La version {version} est prête. Redémarrez le programme pour l'utiliser.",
    updateInstallFailed: "Impossible d'installer la version {version}. Téléchargez-la manuellement.",
    restartFailed: "Impossible de redémarrer. Fermez puis rouvrez le programme vous-même.",
    waitForUpdates: "Attendez la fin de l'opération en cours.",
    upToDate: "Vous avez la dernière version.",
    updateCheckFailed: "Impossible de chercher une nouvelle version.",
    tabStats: "Statistiques",
    tabIgnored: "Ignorées",
    tabPinned: "Épinglées",
    descStats: "Votre activité dans Winget Portable depuis le premier lancement.",
    descIgnored: "Ces applications sont masquées dans les résultats.",
    descPinned:
      "Winget ne met pas à jour ces applications tant qu'elles sont épinglées.",
    statTotalPackages: "Mises à jour",
    statUniqueApps: "Applications distinctes",
    statMostUpdated: "La plus mise à jour",
    statDaysActive: "Jours depuis le début",
    statTotalScans: "Recherches",
    statAppRuns: "Lancements",
    listIsEmpty: "La liste est vide",
    removeFromBlacklist: "Ne plus ignorer",
    loadingPins: "Chargement...",
    noPinnedApps: "Aucune application épinglée",
    errorLoadingPins: "Impossible de charger les applications épinglées",
    unpinTitle: "Désépingler",
    unpinFailed: "Impossible de désépingler l'application",
  },
  it: {
    title: "Aggiorna app",
    description:
      "Trova le nuove versioni del software installato e lo aggiorna con winget.",
    scanBtn: "Cerca aggiornamenti",
    updateSelectedBtn: "Aggiorna selezionate ({count})",
    stopBtn: "Ferma dopo questa",
    searchPlaceholder: "Cerca app...",
    colName: "Nome",
    colCurrent: "Attuale",
    colNew: "Nuova",
    colStatus: "Stato",
    consoleClear: "Pulisci console",
    consoleMinimize: "Riduci",
    consoleMaximize: "Ingrandisci",
    ready: "Pronto...",
    scanning: "Ricerca aggiornamenti...",
    scanFinished: "Ricerca completata. Scegli le app da aggiornare.",
    noUpdates: "Nessun aggiornamento trovato.",
    updating: "Aggiornamento delle app selezionate...",
    verifying: "Controllo delle versioni installate...",
    stopping: "Mi fermo dopo l'app in corso...",
    summary:
      "Fatto. Aggiornate: {updated}, non riuscite: {failed}, non confermate: {unverified}.",
    error: "Errore",
    "status.queued": "In coda",
    "status.updating": "Aggiornamento...",
    "status.updated": "Aggiornata",
    "status.failed": "Non riuscita",
    "status.unverified": "Non confermata",
    unverifiedHint:
      "Il programma di installazione ha segnalato un esito positivo, ma winget vede ancora la vecchia versione. Riavvia l'app o Windows e ripeti la ricerca.",
    "progress.refreshingSources":
      "Aggiorno le origini di winget e riprovo",
    "progress.retryingWithoutSilent":
      "Installazione silenziosa non riuscita, provo la modalità predefinita di winget",
    "progress.uninstalling": "Disinstallo la versione attuale",
    "progress.installing": "Installo la nuova versione",
    "reason.standardUserRequired":
      "Questa app non si può aggiornare con i diritti di amministratore. Avvia Winget Portable normalmente e riprova.",
    "reason.adminRequired":
      "Questo aggiornamento richiede i diritti di amministratore. Usa il pulsante con lo scudo per riavviare come amministratore.",
    "reason.incompatibleInstaller":
      "La nuova versione usa un altro tipo di installazione, quindi winget non può aggiornare questa copia. Reinstallare l'app risolve il problema.",
    "reason.notApplicable":
      "Winget non ha un aggiornamento adatto a questa installazione. L'app potrebbe essere già aggiornata o da reinstallare.",
    "reason.hashMismatch":
      "Il file scaricato non corrisponde al catalogo di winget. Di solito il produttore ha già pubblicato una versione più recente: riprova tra qualche ora.",
    "reason.downloadFailed":
      "Impossibile scaricare il programma di installazione. Controlla la connessione e riprova.",
    "reason.inUse":
      "L'app è aperta. Chiudila, anche nell'area di notifica, e riprova.",
    "reason.installerBusy":
      "È in corso un'altra installazione. Attendi che finisca e riprova.",
    "reason.rebootRequired":
      "Windows va riavviato prima di installare questo aggiornamento.",
    "reason.diskFull": "Spazio su disco insufficiente.",
    "reason.agreementsRequired":
      "Gli accordi del pacchetto non sono stati accettati. Attiva l'accettazione automatica nelle impostazioni.",
    "reason.pinned":
      "L'app è bloccata alla versione attuale. Sbloccala per aggiornarla.",
    "reason.blockedByPolicy":
      "I criteri della tua organizzazione bloccano questa installazione.",
    "reason.cancelled": "L'installazione è stata annullata.",
    "reason.notFound": "Winget non ha trovato questa app.",
    "reason.sourceUnavailable":
      "L'origine di winget non è disponibile. Controlla la connessione e riprova.",
    "reason.installerFailed":
      "Il programma di installazione ha segnalato un errore. Chiudi l'app e riprova. I dettagli sono nella console.",
    "reason.wingetMissing":
      "Winget non è stato trovato. Installa \"Programma di installazione app\" dal Microsoft Store.",
    "reason.wingetCrashed": "Winget si è arrestato all'avvio. Chiudi le altre finestre di winget e riprova. Se non basta, aggiorna \"Programma di installazione app\" nel Microsoft Store.",
    "reason.unknown": "Winget ha segnalato un errore imprevisto.",
    reinstallBtn: "Reinstalla",
    reinstallTitle: "Reinstallare {name}?",
    reinstallMessage:
      "Prima verrà disinstallata la versione attuale, poi installata quella nuova. Chiudi l'app prima di continuare. Alcune app eliminano le impostazioni o ti disconnettono quando vengono disinstallate.",
    pinApp: "Blocca questa versione",
    unpinApp: "Sblocca",
    ignoreApp: "Ignora questa app",
    tipPin:
      "Winget salta le app bloccate finché non le sblocchi. Puoi gestirle nel pannello.",
    tipReinstall:
      "Disinstalla l'app e installa la nuova versione. Utile quando il normale aggiornamento continua a non riuscire.",
    tipIgnore:
      "Nasconde questa app nelle prossime ricerche. Puoi gestire le app ignorate nel pannello.",
    addedToIgnored: "{name} aggiunta alle app ignorate",
    settingsTitle: "Impostazioni",
    themeTitle: "Cambia tema",
    dashboardTitle: "Pannello",
    restartAsAdmin: "Riavvia come amministratore",
    restartAsAdminMessage:
      "Windows chiederà l'autorizzazione una sola volta invece che per ogni app. Alcune app, come Spotify, non si possono aggiornare in questa modalità.",
    restartAsAdminFailed: "Impossibile riavviare come amministratore",
    restartBtn: "Riavvia",
    runningAsAdmin: "In esecuzione come amministratore",
    cancelBtn: "Annulla",
    closeBtn: "Chiudi",
    sectionGeneral: "Generale",
    sectionScanning: "Ricerca e aggiornamenti",
    sectionSystem: "Applicazione",
    lang: "Lingua",
    autoAccept: "Accetta accordi e installa in silenzio",
    includeUnknown: "Mostra app con versione sconosciuta",
    includePinned: "Mostra app bloccate",
    accentColor: "Colore accento",
    resetAccent: "Ripristina",
    reduceMotion: "Riduci animazioni",
    startupCheck: "Aggiorna Winget Portable automaticamente",
    tipAutoAccept:
      "Accetta gli accordi ed esegue le installazioni senza finestre. Se disattivata, i pacchetti che richiedono un accordo non verranno installati.",
    tipUnknown:
      "Mostra le app di cui winget non riesce a leggere la versione installata. Possono ricomparire dopo un aggiornamento riuscito.",
    tipPinned: "Include nei risultati le app bloccate a una versione specifica.",
    tipMotion: "Disattiva le animazioni e la sfocatura dello sfondo.",
    tipStartup: "All'avvio scarica da GitHub la versione più recente. Verrà usata dal prossimo avvio del programma.",
    checkAppUpdate: "Cerca una nuova versione",
    downloadUpdate: "Apri pagina di download",
    checking: "Controllo in corso...",
    updateAvailable: "È disponibile la versione {version}.",
    installAppUpdate: "Aggiorna ora",
    downloadingUpdate: "Download della versione {version}: {percent}%",
    updateInstalled: "La versione {version} è pronta. Riavvia il programma per usarla.",
    updateInstallFailed: "Impossibile installare la versione {version}. Scaricala manualmente.",
    restartFailed: "Impossibile riavviare. Chiudi e riapri il programma manualmente.",
    waitForUpdates: "Attendi il termine dell'operazione in corso.",
    upToDate: "Hai l'ultima versione.",
    updateCheckFailed: "Impossibile cercare una nuova versione.",
    tabStats: "Statistiche",
    tabIgnored: "Ignorate",
    tabPinned: "Bloccate",
    descStats: "La tua attività in Winget Portable dal primo avvio.",
    descIgnored: "Queste app sono nascoste nei risultati.",
    descPinned: "Winget non aggiorna queste app finché non le sblocchi.",
    statTotalPackages: "Aggiornamenti",
    statUniqueApps: "App diverse",
    statMostUpdated: "Più aggiornata",
    statDaysActive: "Giorni dal primo uso",
    statTotalScans: "Ricerche",
    statAppRuns: "Avvii",
    listIsEmpty: "L'elenco è vuoto",
    removeFromBlacklist: "Non ignorare più",
    loadingPins: "Caricamento...",
    noPinnedApps: "Nessuna app bloccata",
    errorLoadingPins: "Impossibile caricare le app bloccate",
    unpinTitle: "Sblocca",
    unpinFailed: "Impossibile sbloccare l'app",
  },
};

const listeners = new Set();
let current = FALLBACK_LANGUAGE;

export const currentLanguage = () => current;

export const onLanguageChange = (listener) => listeners.add(listener);

export function t(key, values = {}) {
  const text =
    translations[current][key] ?? translations[FALLBACK_LANGUAGE][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

export function translate(root) {
  for (const element of root.querySelectorAll("[data-i18n]"))
    element.textContent = t(element.dataset.i18n);
  for (const element of root.querySelectorAll("[data-i18n-title]")) {
    element.title = t(element.dataset.i18nTitle);
    element.setAttribute("aria-label", element.title);
  }
  for (const element of root.querySelectorAll("[data-i18n-placeholder]"))
    element.placeholder = t(element.dataset.i18nPlaceholder);
}

export function setLanguage(language) {
  if (!translations[language]) return;
  current = language;
  localStorage.setItem(LANGUAGE_KEY, language);
  document.documentElement.lang = language;
  translate(document);
  for (const listener of listeners) listener();
}

export function initializeLanguage() {
  const preferred = [
    localStorage.getItem(LANGUAGE_KEY),
    navigator.language.slice(0, 2).toLowerCase(),
  ].find((language) => translations[language]);
  current = preferred ?? FALLBACK_LANGUAGE;
  document.documentElement.lang = current;
  translate(document);
}
