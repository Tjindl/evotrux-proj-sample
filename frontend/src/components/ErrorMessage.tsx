interface ErrorMessageProps {
    message: string;
    onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
    return (
        <div className="error-container" id="error-message">
            <div className="error-icon">⚠</div>
            <p>{message}</p>
            {onRetry && (
                <button onClick={onRetry} className="btn btn-primary btn-sm" id="error-retry">
                    Try Again
                </button>
            )}
        </div>
    );
}
