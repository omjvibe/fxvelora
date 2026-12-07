"use client"

import { useEffect } from "react"

declare global {
    interface Window {
        smartsupp: any
        _smartsupp: any
    }
}

const SMARTSUPP_KEY = "41e51b31c579f11fc3412c4838ec8702d8158a6b"

export function SmartSuppChat() {
    useEffect(() => {
        window._smartsupp = window._smartsupp || {}
        window._smartsupp.key = SMARTSUPP_KEY

        const initSmartsupp = (d: Document) => {
            const s = d.getElementsByTagName("script")[0]
            const c = d.createElement("script")
            c.type = "text/javascript"
            c.charset = "utf-8"
            c.async = true
            c.src = "https://www.smartsuppchat.com/loader.js?"
            if (s && s.parentNode) {
                s.parentNode.insertBefore(c, s)
            } else {
                d.head.appendChild(c)
            }
        }

        if (!window.smartsupp) {
            const smartsuppFn: any = function () {
                smartsuppFn._.push(arguments)
            }
            smartsuppFn._ = []
            window.smartsupp = smartsuppFn
            initSmartsupp(document)
        }
    }, [])

    return (
        <noscript>
            Powered by{" "}
            <a href="https://www.smartsupp.com" target="_blank" rel="noreferrer">
                Smartsupp
            </a>
        </noscript>
    )
}
