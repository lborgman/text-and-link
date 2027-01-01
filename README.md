# Clean Link & helpers

<style>
   figure {
    margin-left: 20px;
    max-width: 337px;
    width: calc(100% - 20px);
    margin-bottom: 30px;
    img {
      width: 100%;
      height: auto;
    }
    figcaption {
      font-style: italic;
    }
   }
</style>


This reposity contains two parts:

1. A simple app: [Clean Link](#clean-link)
2. [A framework](#a-framework-for-using-beer-css) that might make [Beer CSS](https://www.beercss.com) easier to use. (This is used by Clean Link.)

## Clean Link

The web page __Clean Link__ can remove [click identifiers](https://en.wikipedia.org/wiki/Click_identifier) from a link.
Just enter the link that may contain click identifier and immediately get a cleaned and much shorter link that you can copy and use on social media etc:

To use __Clean Link__ open this web page:
* [https://lborgman.github.io/text-and-link/text-and-link.html](https://lborgman.github.io/text-and-link/text-and-link.html)
(in your web browser, not inside the social media where you might be reading this information page).

### Share target

On some devices you can send links directly to this app from any other application on your device using your system's native share.  (Currently this only works well on __Android devices/mobiles__.)

1. __Install this web page__

   - For the share feature to work the web page __Clean Link__ must be installed (in your web browser) on your device.
   - Open this web page in your mobile browser (I have tested only in __Google Chrome__ and I think that it currently can work on with Goggle Chrome).
   - Tap your browser's menu (it looks like __⋮__) and select __Install and create shortcut__. (The name of the menu entry may change with future web browser version.)

1. __Share Content From Other Apps__

   - Then open any app (such as Twitter, YouTube, or your mobile browser).
   - Find something you want to share, and tap the native __Share icon__ (<img src="https://lborgman.github.io/text-and-link/share.svg" height="16" width="16" alt="Share icon" />)
   - Look through your device's popup share sheet menu. Tap the icon for __Clean Link__ from the list of available apps:
<img src="https://lborgman.github.io/text-and-link/clean-link.svg" alt="Logo" width="26" height="26" xalign="left"
    style="vertical-align:text-top; margin-left:10px;" />

1. __What Happens Next__

   - __Clean Link__ will automatically launch.
   - The shared link will instantly pre-fill, allowing you to copy immediately with the click identifiers removed.

<!-- Final high-performance tag for your above-the-fold screenshot -->
<figure>
<img
  src="./screenshot2.webp"
  alt="App interface screenshot"
  width="240"
  height="340"
  fetchpriority="low"
  decoding="async"
/>
<figcaption>Screenshot, share target</figcaption>
</figure>



## A framework for using Beer CSS

This framework consists of a couple of CSS and JavaScript files. Most files can be loaded from JsDelivr using links like this:
> https://cdn.jsdelivr.net/gh/lborgman/text-and-link@main/{path}/{file}

You can for example do this:
> m = await import("https://cdn.jsdelivr.net/gh/lborgman/text-and-link@main/basic-ui/basic-check-setup.js");

<!--
  https://www.jsdelivr.com/tools/purge
  Create the list with mm4i:
  get-jsdelivr-links-to-purge.ps1
-->

### CSS

This library is sort of an add-on to Beer CSS. If you want to you can just add the two CSS files to your project. Note the order of the files! (You also needs the MDC icons from Google. More about that later.)

> \<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/beercss@5.0.3/dist/cdn/beer.css" crossorigin="anonymous">
> \<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lborgman/text-and-link@main/basic-ui/basic-ui.css" crossorigin="anonymous">

#### [basic-ui/basic-ui.css](https://github.com/lborgman/text-and-link/blob/main/basic-ui/basic-ui.css)

This file contains CSS for _basic-ui.js_. (You may perhaps find some rules opiniated. You can override them yourself.)  It overrides some CSS rules from Beer. It also contains CSS rules that allows you to just write **\<input type="checkbox">**, etc and still get the \<input> styled the Beer CSS way.

### --font-icon - select icon font source

(This CSS variable is inherited from Beer CSS.)

The icons used here are from Google Material Symbols font. They can have three slightly different forms. Beer CSS defines these:

* Material Symbols Outlined (default)
* Material Symbols Rounded
* Material Symbols Sharp

They look pretty much the same so most people do not care. If you happen to care you can fine tune them even more. See the .css files to figure out how.

The three choices above are about 1MB each. You can load a smaller subset:

* Material Symbols Subset (This is Beer CSS subset)

To choose between those just set --font-icon to the desired name.  (You can set it both from CSS and JavaScript.)

When you choose any of the first three the font will be loaded directly from Google. It is about 1 MB. However there is a fourth value, a smaller file that you can have in your project:

* Material Symbols Basic-UI Subset

My recommendation is that you stay with the default value of --font-icon during development. And then set it to this latest value when you are ready.  You will then be guided how to create a .woff2 file with the icons you need. You can set the value like this (after loading "beer.css"):
```HTML
<style>
  :root {
    --font-icon: "Material Symbols Basic-UI Subset";
  }
</style>
```

#### Why do not use `Material Symbols Subset` font face name

In CSS, `@font-face` rules with identical descriptors (`font-family`, `font-weight`, `font-style`) **stack rather than overwrite** each other.

If we would reuse Beer CSS's built-in family name `"Material Symbols Subset"`), your rule is tried first—but if your `.woff2` path is missing or fails to load, the browser silently falls back to Beer CSS's `@font-face` rule and downloads the font from `cdn.jsdelivr.net`. Using a distinct `font-family` name with `--font-icon` ensures your subset is the sole font source and makes any path errors immediately visible during development.

### JavaScript




<!--
A useful search in vscode for detecting circular esm loading.
Searches for imports on top level.
^(?:(?:const|let|var)\s+\w+\s*=\s*)?(?:await\s+)?import\s*\(
-->
This is the end