import {
    useEffect,
    useRef,
    useState
} from 'react';

import {
    ArrowLeft,
    ArrowRight,
    Bookmark,
    Check,
    CheckCircle2,
    ChevronDown,
    Copy,
    AlertTriangle,
    RotateCcw,
    X,
    Hand,
    ClipboardCheck
} from 'lucide-react';

import type {
    Article,
    StepImage
} from '../types';

import {
    read,
    write
} from '../utils/storage';

interface GuideProps {
    article: Article;
    category: string;
    saved: boolean;

    onSave: () => void;
    onBack: () => void;
}

export default function Guide({
    article,
    category,
    saved,
    onSave,
    onBack
}: GuideProps) {

    const total = article.steps.length;

    const [active, setActive] = useState(0);

    const [done, setDone] = useState<number[]>(
        () => read<number[]>(
            'progress:' + article.id,
            []
        ).filter(i => i >= 0 && i < total)
    );

    const [overview, setOverview] = useState(false);

    const [copied, setCopied] = useState('');

    const [photo, setPhoto] =
        useState<StepImage | null>(null);

    const [manualCopy, setManualCopy] =
        useState('');

    const rail = useRef<HTMLDivElement>(null);

    const current = useRef(0);

    const timer =
        useRef<number | undefined>(undefined);

    // ===================================
    // SAVE PROGRESS
    // ===================================

    useEffect(() => {

        write(
            'progress:' + article.id,
            done
        );

    }, [done, article.id]);

    useEffect(() => {

        document.title =
            article.title + ' | IT Helpdesk';

        return () => {
            document.title =
                'IT Helpdesk Knowledge Base';
        };

    }, [article.title]);

    useEffect(() => {

        const element = rail.current;

        if (!element) return;

        const observer = new ResizeObserver(() => {

            element.scrollLeft =
                current.current * element.clientWidth;

        });

        observer.observe(element);

        return () => {
            observer.disconnect();
            window.clearTimeout(timer.current);
        };

    }, []);

    // ===================================
    // CHANGE STEP
    // ===================================

    function go(index: number) {

        const next = Math.max(
            0,
            Math.min(total - 1, index)
        );

        current.current = next;

        setActive(next);
        setOverview(false);

        const element = rail.current;

        if (element) {

            element.scrollTo({
                left: next * element.clientWidth,
                behavior: window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                ).matches
                    ? 'auto'
                    : 'smooth'
            });

        }
    }

    // ===================================
    // SWIPE
    // ===================================

    function handleScroll() {

        const element = rail.current;

        if (!element || !element.clientWidth) {
            return;
        }

        const index = Math.round(
            element.scrollLeft
            / element.clientWidth
        );

        const next = Math.max(
            0,
            Math.min(total - 1, index)
        );

        current.current = next;

        setActive(next);
    }

    // ===================================
    // COMPLETE STEP
    // ===================================

    function toggleComplete(index: number) {

        setDone(previous =>

            previous.includes(index)

                ? previous.filter(
                    item => item !== index
                )

                : [...previous, index]

        );
    }

    // ===================================
    // COPY COMMAND
    // ===================================

    async function copyCommand(
        command: string,
        key: string
    ) {

        try {

            await navigator.clipboard.writeText(
                command
            );

            setCopied(key);

            window.clearTimeout(timer.current);

            timer.current = window.setTimeout(
                () => setCopied(''),
                1600
            );

        } catch {

            setManualCopy(command);

        }
    }

    // ===================================
    // KEYBOARD NAVIGATION
    // ===================================

    useEffect(() => {

        function handleKey(event: KeyboardEvent) {

            if (event.key === 'Escape') {

                setPhoto(null);
                setManualCopy('');
                setOverview(false);

                return;
            }

            if (
                photo ||
                manualCopy ||
                overview ||
                event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLTextAreaElement
            ) {
                return;
            }

            if (event.key === 'ArrowRight') {

                event.preventDefault();

                go(current.current + 1);
            }

            if (event.key === 'ArrowLeft') {

                event.preventDefault();

                go(current.current - 1);
            }
        }

        window.addEventListener(
            'keydown',
            handleKey
        );

        return () => {

            window.removeEventListener(
                'keydown',
                handleKey
            );

        };

    }, [photo, manualCopy, overview, total]);

    if (total === 0) {

        return (
            <div className="empty">

                <h2>Chưa có bước hướng dẫn</h2>

                <button
                    className="secondary"
                    onClick={onBack}
                >
                    Quay lại
                </button>

            </div>
        );
    }

    return (

        <section className="guide">

            {/* FIXED HEADER */}

            <header className="guide-header">

                <div className="guide-title-row">

                    <button
                        className="icon-btn"
                        aria-label="Quay lại"
                        onClick={onBack}
                    >
                        <ArrowLeft size={24} />
                    </button>

                    <div className="guide-title">

                        <div className="meta">
                            {category} · {article.id}
                        </div>

                        <h1>{article.title}</h1>

                    </div>

                    <button
                        className={
                            'icon-btn ' +
                            (saved ? 'is-saved' : '')
                        }
                        aria-label={
                            saved ? 'Bỏ lưu' : 'Lưu'
                        }
                        onClick={onSave}
                        aria-pressed={saved}
                    >

                        <Bookmark
                            fill={
                                saved
                                    ? 'currentColor'
                                    : 'none'
                            }
                        />

                    </button>

                </div>

                {/* PROGRESS SUMMARY */}

                <div className="progress-title">

                    <button
                        className="step-menu"
                        onClick={() => setOverview(v => !v)}
                        aria-expanded={overview}
                    >

                        Bước {active + 1} / {total}

                        <ChevronDown size={16} />

                    </button>

                    <span>

                        <CheckCircle2 size={15} />

                        {done.length}/{total} đã thực hiện

                    </span>

                </div>

                <div className="progress-track">

                    {article.steps.map((step, index) => (

                        <button
                            key={index}
                            title={step.title}
                            aria-label={`Đến bước ${index + 1}`}
                            className={
                                (active === index ? 'current ' : '') +
                                (done.includes(index) ? 'checked' : '')
                            }
                            onClick={() => go(index)}
                        />

                    ))}

                </div>

                {/* STEP OVERVIEW */}

                {overview && (

                    <div className="step-overview">

                        <div className="overview-heading">

                            <strong>Các bước xử lý</strong>

                            <button
                                className="icon-btn"
                                aria-label="Đóng danh sách"
                                onClick={() => setOverview(false)}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {article.steps.map((step, index) => (

                            <button
                                key={index}
                                className={
                                    'overview-item ' +
                                    (
                                        active === index
                                            ? 'selected'
                                            : ''
                                    )
                                }
                                onClick={() => go(index)}
                            >

                                <span>
                                    {index + 1}. {step.title}
                                </span>

                                {done.includes(index) && (
                                    <Check size={18} />
                                )}

                            </button>

                        ))}

                        <button
                            className="reset"
                            onClick={() => {
                                setDone([]);
                                go(0);
                            }}
                        >

                            <RotateCcw size={16} />

                            Làm lại từ đầu

                        </button>

                    </div>

                )}

            </header>

            {/* HORIZONTAL SWIPE */}

            <div
                className="swipe-rail"
                ref={rail}
                onScroll={handleScroll}
                aria-label="Vuốt ngang để chuyển bước"
            >

                {article.steps.map((step, index) => (

                    <div
                        className="step-slide"
                        key={index}
                        aria-hidden={index !== active}
                        inert={index !== active}
                    >

                        <article className="step-card">

                            <div className="step-number">

                                BƯỚC {
                                    String(index + 1)
                                        .padStart(2, '0')
                                }

                            </div>

                            <h2>{step.title}</h2>

                            <p className="step-description">
                                {step.description}
                            </p>

                            {/* IMAGES */}

                            {step.images?.map((image, i) => (

                                <button
                                    key={i}
                                    className="step-image"
                                    onClick={() => setPhoto(image)}
                                >

                                    <img
                                        src={image.url}
                                        alt={
                                            image.caption
                                            || step.title
                                        }
                                    />

                                    {image.caption && (
                                        <span>{image.caption}</span>
                                    )}

                                </button>

                            ))}

                            {/* WARNING */}

                            {step.warning && (

                                <div className="notice warning">

                                    <AlertTriangle size={21} />

                                    <div>

                                        <strong>Lưu ý</strong>

                                        <p>{step.warning}</p>

                                    </div>

                                </div>

                            )}

                            {/* COMMAND */}

                            {!!step.commands?.length && (

                                <div className="command-block">

                                    <div className="command-head">

                                        <span>COMMAND</span>

                                        <button
                                            onClick={() =>
                                                copyCommand(
                                                    step.commands!.join('\n'),
                                                    String(index)
                                                )
                                            }
                                        >

                                            {copied === String(index)

                                                ? <Check size={16} />

                                                : <Copy size={16} />

                                            }

                                            {copied === String(index)
                                                ? 'Đã copy'
                                                : 'Copy'
                                            }

                                        </button>

                                    </div>

                                    <pre>
                                        {step.commands.join('\n')}
                                    </pre>

                                </div>

                            )}

                            {/* EXPECTED RESULT */}

                            <div className="notice expected">

                                <CheckCircle2 size={21} />

                                <div>

                                    <strong>Kết quả mong đợi</strong>

                                    <p>{step.expected}</p>

                                </div>

                            </div>

                            {/* FAILURE */}

                            {step.failure && (

                                <div className="notice failure">

                                    <AlertTriangle size={20} />

                                    <div>

                                        <strong>
                                            Nếu chưa thành công
                                        </strong>

                                        <p>{step.failure}</p>

                                    </div>

                                </div>

                            )}

                            {/* ESCALATION */}

                            {index === total - 1 && (

                                <div className="escalation">

                                    <strong>
                                        Nếu sự cố vẫn chưa được xử lý
                                    </strong>

                                    <p>{article.escalation}</p>

                                </div>

                            )}

                            {/* COMPLETE BUTTON */}

                            <button
                                className={
                                    'complete-step ' +
                                    (
                                        done.includes(index)
                                            ? 'completed'
                                            : ''
                                    )
                                }
                                onClick={() =>
                                    toggleComplete(index)
                                }
                                aria-pressed={done.includes(index)}
                            >

                                <span className="check-box">

                                    {done.includes(index) && (
                                        <Check size={17} />
                                    )}

                                </span>

                                {done.includes(index)

                                    ? 'Đã thực hiện bước này'

                                    : 'Đánh dấu đã thực hiện'

                                }

                            </button>

                        </article>

                    </div>

                ))}

            </div>

            {/* FIXED FOOTER */}

            <footer className="guide-footer">

                {done.length === total && (

                    <div className="all-completed">

                        <ClipboardCheck size={18} />

                        Đã kiểm tra hết các bước

                    </div>

                )}

                <div className="guide-dots">

                    {article.steps.map((_, index) => (

                        <button
                            key={index}
                            aria-label={`Bước ${index + 1}`}
                            className={
                                active === index
                                    ? 'active'
                                    : ''
                            }
                            onClick={() => go(index)}
                        />

                    ))}

                </div>

                <div className="swipe-hint">

                    <Hand size={15} />

                    Vuốt ngang để chuyển bước

                </div>

                <div className="guide-actions">

                    <button
                        className="secondary"
                        disabled={active === 0}
                        onClick={() => go(active - 1)}
                    >

                        <ArrowLeft size={19} />

                        Trước

                    </button>

                    <button
                        className="primary"
                        onClick={() => {

                            if (active === total - 1) {
                                setOverview(true);
                            } else {
                                go(active + 1);
                            }

                        }}
                    >

                        {active === total - 1
                            ? 'Tổng quan'
                            : 'Tiếp theo'
                        }

                        <ArrowRight size={19} />

                    </button>

                </div>

            </footer>

            {/* IMAGE PREVIEW */}

            {photo && (

                <div
                    className="modal-shade"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Ảnh hướng dẫn"
                >

                    <button
                        className="close-modal icon-btn"
                        aria-label="Đóng ảnh"
                        onClick={() => setPhoto(null)}
                    >
                        <X size={24} />
                    </button>

                    <img
                        className="full-photo"
                        src={photo.url}
                        alt={
                            photo.caption
                            || 'Ảnh hướng dẫn'
                        }
                    />

                </div>

            )}

            {/* MANUAL COPY FALLBACK */}

            {manualCopy && (

                <div
                    className="modal-shade"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Sao chép thủ công"
                >

                    <div className="manual-dialog">

                        <h3>Sao chép câu lệnh</h3>

                        <p>
                            Chọn và sao chép nội dung bên dưới.
                        </p>

                        <textarea
                            value={manualCopy}
                            readOnly
                            autoFocus
                            onFocus={event => event.target.select()}
                        />

                        <button
                            className="primary"
                            onClick={() => setManualCopy('')}
                        >
                            Đóng
                        </button>

                    </div>

                </div>

            )}

        </section>

    );
}