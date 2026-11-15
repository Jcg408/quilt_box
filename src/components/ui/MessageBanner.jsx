import { useContext, useEffect } from 'react';
import { MessageContext } from '../../contexts/MessageContext';

const MessageBanner = ({ autoDismissDelay = 5000 }) => {
  const context = useContext(MessageContext);

  if (!context || context.messages.length === 0) {
    return null;
  }

  const message = context.messages[0];

  useEffect(() => {
    if (autoDismissDelay > 0) {
      const timer = setTimeout(() => {
        context.removeMessage(message.id);
      }, autoDismissDelay);

      return () => clearTimeout(timer);
    }
  }, [message.id, context, autoDismissDelay]);

  const isError = message.type === 'error';
  const bgColor = isError ? 'bg-red-50' : 'bg-green-50';
  const borderColor = isError ? 'border-red-200' : 'border-green-200';
  const textColor = isError ? 'text-red-800' : 'text-green-800';
  const messageTextColor = isError ? 'text-red-700' : 'text-green-700';
  const closeButtonColor = isError ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800';

  let displayMessage = message.message;
  if (!isError && message.message.includes('@')) {
    displayMessage = `Email sent to ${message.message}`;
  }

  return (
    <div className={`mb-6 p-4 ${bgColor} border ${borderColor} rounded-lg flex justify-between items-start`}>
      <div>
        <p className={`${textColor} font-semibold`}>
          {isError ? 'Error' : 'Success'}
        </p>
        <p className={`${messageTextColor} text-sm`}>
          {displayMessage}
        </p>
      </div>
      <button
        onClick={() => context.removeMessage(message.id)}
        className={`${closeButtonColor} font-bold text-xl`}
      >
        ×
      </button>
    </div>
  );
};

export default MessageBanner;
