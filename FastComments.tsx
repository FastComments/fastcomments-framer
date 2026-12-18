import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { useEffect, useRef } from "react"

type WidgetInstance = { destroy?: () => void; close?: () => void }
type WidgetConstructor = (element: HTMLElement, config: object) => WidgetInstance | undefined

declare global {
    interface Window {
        FastCommentsUI?: WidgetConstructor
        FastCommentsLiveChat?: WidgetConstructor
    }
}

type WidgetType = "comments" | "chat"
type ThreadMode = "path" | "custom"
type Region = "us" | "eu"

interface Props {
    tenantId: string
    widget: WidgetType
    threadMode: ThreadMode
    threadId: string
    region: Region
    darkBackground: boolean
    locale: string
    style?: React.CSSProperties
}

const WIDGETS: Record<WidgetType, { script: string; get: () => WidgetConstructor | undefined }> = {
    comments: { script: "embed-v2", get: () => window.FastCommentsUI },
    chat: { script: "embed-live-chat", get: () => window.FastCommentsLiveChat },
}

// One script tag per URL, shared by every instance on the page. The tag goes inside the
// component's own container so the component never touches document.body or document.head.
const scriptLoads: Record<string, Promise<void>> = {}

function loadScript(src: string, parent: HTMLElement): Promise<void> {
    if (!scriptLoads[src]) {
        scriptLoads[src] = new Promise<void>((resolve, reject) => {
            const script = document.createElement("script")
            script.src = src
            script.async = true
            script.onload = () => resolve()
            script.onerror = () => {
                delete scriptLoads[src]
                reject(new Error("Could not load " + src))
            }
            parent.appendChild(script)
        })
    }
    return scriptLoads[src]
}

/**
 * FastComments: live comments or streaming chat for any Framer page.
 *
 * @framerIntrinsicWidth 640
 * @framerIntrinsicHeight 420
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function FastComments(props: Props) {
    const { tenantId, widget, threadMode, threadId, region, darkBackground, locale, style } = props
    const containerRef = useRef<HTMLDivElement>(null)
    const isStatic = useIsStaticRenderer()

    useEffect(() => {
        const element = containerRef.current
        if (isStatic || !element) return

        let cancelled = false
        let instance: WidgetInstance | undefined
        const definition = WIDGETS[widget] || WIDGETS.comments
        const host = region === "eu" ? "https://cdn-eu.fastcomments.com" : "https://cdn.fastcomments.com"

        const config: Record<string, unknown> = {
            tenantId: tenantId.trim() || "demo",
            urlId: threadMode === "custom" && threadId.trim() ? threadId.trim() : window.location.pathname,
            url: window.location.origin + window.location.pathname,
            pageTitle: document.title,
            hasDarkBackground: darkBackground,
        }
        if (region === "eu") config.region = "eu"
        if (locale.trim()) config.locale = locale.trim()

        const existing = definition.get()
        const ready = existing ? Promise.resolve() : loadScript(`${host}/js/${definition.script}.min.js`, element)
        ready
            .then(() => {
                const create = definition.get()
                if (cancelled || !create) return
                instance = create(element, config)
            })
            .catch(() => {
                if (!cancelled) element.textContent = "The comments could not be loaded."
            })

        return () => {
            cancelled = true
            if (instance && instance.destroy) instance.destroy()
            else if (instance && instance.close) instance.close()
            element.replaceChildren()
        }
    }, [isStatic, tenantId, widget, threadMode, threadId, region, darkBackground, locale])

    if (isStatic) {
        return <CanvasPreview {...props} />
    }

    return <div ref={containerRef} style={{ width: "100%", minHeight: 200, ...style }} />
}

// The real widget only runs on the published site: the canvas is on a framer.com domain,
// which the customer's FastComments account would reject.
function CanvasPreview({ tenantId, widget, threadMode, threadId, darkBackground, style }: Props) {
    const fg = darkBackground ? "#f2f2f2" : "#1d1d1f"
    const muted = darkBackground ? "#b5b5b5" : "#555"
    const line = darkBackground ? "#3a3a3a" : "#e3e3e3"
    const thread = threadMode === "custom" && threadId.trim() ? threadId.trim() : "each page's path"
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                minHeight: 200,
                boxSizing: "border-box",
                padding: 24,
                border: `1px solid ${line}`,
                borderRadius: 8,
                color: fg,
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 15,
                lineHeight: 1.5,
                ...style,
            }}
        >
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                FastComments {widget === "chat" ? "streaming chat" : "comments"}
            </div>
            <div style={{ color: muted }}>
                The live widget loads on your published site and in Preview.
            </div>
            <div style={{ marginTop: 16, color: muted }}>
                Tenant ID: {tenantId.trim() || "demo (set your own in the properties panel)"}
                <br />
                Thread: {thread}
            </div>
        </div>
    )
}

FastComments.defaultProps = {
    tenantId: "demo",
    widget: "comments",
    threadMode: "path",
    threadId: "",
    region: "us",
    darkBackground: false,
    locale: "",
}

addPropertyControls(FastComments, {
    tenantId: {
        type: ControlType.String,
        title: "Tenant ID",
        defaultValue: "demo",
        placeholder: "From fastcomments.com, My Account",
        description: "Find it at fastcomments.com/auth/my-account/api-secret. Add your site's domain under Domains.",
    },
    widget: {
        type: ControlType.Enum,
        title: "Widget",
        options: ["comments", "chat"],
        optionTitles: ["Comments", "Streaming Chat"],
        defaultValue: "comments",
        displaySegmentedControl: true,
    },
    threadMode: {
        type: ControlType.Enum,
        title: "Thread",
        options: ["path", "custom"],
        optionTitles: ["Per Page", "Custom ID"],
        defaultValue: "path",
        displaySegmentedControl: true,
    },
    threadId: {
        type: ControlType.String,
        title: "Thread ID",
        defaultValue: "",
        placeholder: "e.g. a CMS slug",
        hidden: (props: Props) => props.threadMode !== "custom",
    },
    region: {
        type: ControlType.Enum,
        title: "Region",
        options: ["us", "eu"],
        optionTitles: ["US", "EU"],
        defaultValue: "us",
        displaySegmentedControl: true,
    },
    darkBackground: {
        type: ControlType.Boolean,
        title: "Dark BG",
        defaultValue: false,
    },
    locale: {
        type: ControlType.String,
        title: "Locale",
        defaultValue: "",
        placeholder: "Auto, or e.g. de_de",
    },
})
