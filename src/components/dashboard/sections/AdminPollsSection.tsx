import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  BarChart3, PlusCircle, Trash2, X, RefreshCw, HelpCircle 
} from 'lucide-react';
import { Poll } from '@/services/authService';

interface AdminPollCreatorProps {
  newPollQuestion: string;
  setNewPollQuestion: (question: string) => void;
  pollOptions: string[];
  handleAddPollOption: () => void;
  handleRemovePollOption: (index: number) => void;
  handlePollOptionChange: (index: number, value: string) => void;
  handleCreatePoll: () => void;
  creatingPoll: boolean;
  onClose: () => void;
}

interface AdminPollsManagerProps {
  polls: Poll[];
  getTotalVotes: (poll: Poll) => number;
  handleTogglePoll: (id: string) => Promise<void> | void;
  handleDeletePoll: (id: string) => Promise<void> | void;
  handleRefreshPolls: () => void;
  refreshing?: boolean;
  onClose: () => void;
}

import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateRequired } from '@/lib/validation';

export const AdminPollCreatorPanel: React.FC<AdminPollCreatorProps> = ({
  newPollQuestion,
  setNewPollQuestion,
  pollOptions,
  handleAddPollOption,
  handleRemovePollOption,
  handlePollOptionChange,
  handleCreatePoll,
  creatingPoll,
  onClose
}) => {
  const [errors, setErrors] = React.useState<Record<string, string | null>>({});

  const validateAndSubmit = () => {
    const qErr = validateRequired(newPollQuestion, 'Poll question');
    const opt0Err = validateRequired(pollOptions[0], 'Option 1');
    const opt1Err = validateRequired(pollOptions[1], 'Option 2');
    const validCount = pollOptions.filter(o => o && o.trim().length > 0).length;
    let generalOptErr: string | null = null;
    if (validCount < 2) {
      generalOptErr = 'Please provide at least 2 non-empty options.';
    }

    if (qErr || opt0Err || opt1Err || generalOptErr) {
      const errs = {
        question: qErr,
        'opt-0': opt0Err,
        'opt-1': opt1Err,
        options: generalOptErr
      };
      setErrors(errs);
      focusFirstInvalidField(['admin-poll-question', 'admin-poll-opt-0', 'admin-poll-opt-1'], errs);
      return;
    }

    setErrors({});
    handleCreatePoll();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border-2 border-primary/30 animate-in zoom-in-95 duration-300">
      <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-primary" />
        Create New Poll
      </h3>
      
      <div className="space-y-4 max-w-2xl">
        <div>
          <FieldLabel htmlFor="admin-poll-question" required>
            Poll Question
          </FieldLabel>
          <Input
            id="admin-poll-question"
            placeholder="e.g., What's your favorite subject?"
            value={newPollQuestion}
            onChange={(e) => {
              setNewPollQuestion(e.target.value);
              if (errors.question) setErrors(prev => ({ ...prev, question: null }));
            }}
            aria-required="true"
            aria-invalid={Boolean(errors.question)}
            aria-describedby={errors.question ? "admin-poll-q-error" : undefined}
            className={`text-sm transition-all focus:scale-[1.01] ${errors.question ? 'border-destructive focus-visible:ring-destructive' : ''}`}
          />
          <FieldError id="admin-poll-q-error" error={errors.question} />
        </div>
        
        <div className="space-y-2">
          <FieldLabel required>
            Options (minimum 2)
          </FieldLabel>
          {pollOptions.map((option, index) => (
            <div key={index} className="space-y-1">
              <div className="flex gap-2">
                <Input
                  id={`admin-poll-opt-${index}`}
                  placeholder={`Option ${index + 1}${index < 2 ? ' *' : ' (Optional)'}`}
                  value={option}
                  onChange={(e) => {
                    handlePollOptionChange(index, e.target.value);
                    if (errors[`opt-${index}`] || errors.options) {
                      setErrors(prev => ({ ...prev, [`opt-${index}`]: null, options: null }));
                    }
                  }}
                  aria-required={index < 2 ? "true" : undefined}
                  aria-invalid={Boolean(errors[`opt-${index}`])}
                  className={`flex-1 text-sm transition-all focus:scale-[1.01] ${errors[`opt-${index}`] ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                {pollOptions.length > 2 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemovePollOption(index)}
                    className="shrink-0 transform hover:scale-110 active:scale-95 transition-all"
                    aria-label={`Remove option ${index + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <FieldError error={errors[`opt-${index}`]} />
            </div>
          ))}
          <FieldError error={errors.options} />
          
          {pollOptions.length < 6 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddPollOption}
              className="mt-2 text-sm transform hover:scale-105 active:scale-95 transition-all"
            >
              <PlusCircle className="h-4 w-4 mr-1" />
              Add Option
            </Button>
          )}
        </div>
        
        <div className="flex gap-2 pt-2">
          <Button
            onClick={validateAndSubmit}
            disabled={creatingPoll}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 transform hover:scale-105 active:scale-95 transition-all hover:shadow-lg"
          >
            {creatingPoll ? 'Creating...' : 'Create Poll'}
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="transform hover:scale-105 active:scale-95 transition-all"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export const AdminPollsManagerPanel: React.FC<AdminPollsManagerProps> = ({
  polls,
  getTotalVotes,
  handleTogglePoll,
  handleDeletePoll,
  handleRefreshPolls,
  refreshing = false,
  onClose
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-5 border-2 border-red-200 animate-in zoom-in-95 duration-300">
      <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-red-600" />
        Manage Polls
      </h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {polls.length === 0 ? (
          <p className="text-muted-foreground text-xs">No polls created yet.</p>
        ) : (
          polls.map((poll, index) => (
            <div 
              key={poll.id} 
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg transform hover:scale-[1.01] transition-all hover:shadow-md animate-in fade-in duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{poll.question}</p>
                <p className="text-xs text-muted-foreground">
                  {getTotalVotes(poll)} votes • 
                  <span className={poll.active ? 'text-green-600 font-medium' : 'text-gray-400'}>
                    {poll.active ? ' Active' : ' Inactive'}
                  </span>
                  • {new Date(poll.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleTogglePoll(poll.id)}
                  className={`text-xs transform hover:scale-110 transition-all px-3 py-1 rounded ${
                    poll.active 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {poll.active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleDeletePoll(poll.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 transform hover:scale-110 active:scale-95 transition-all px-3 py-1 rounded"
                >
                  <Trash2 className="h-4 w-4 inline mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="mt-4 flex gap-2">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 transform hover:scale-105 active:scale-95 transition-all"
        >
          Close
        </Button>
        <Button
          variant="default"
          onClick={handleRefreshPolls}
          className="flex-1 transform hover:scale-105 active:scale-95 transition-all"
        >
          <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
    </div>
  );
};
