import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, X, BarChart3 } from 'lucide-react';
import { authService } from '@/services/authService';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateRequired } from '@/lib/validation';

interface CreatePollProps {
  onPollCreated: () => void;
}

export const CreatePoll = ({ onPollCreated }: CreatePollProps) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (errors[`option-${index}`] || errors.options) {
      setErrors(prev => ({ ...prev, [`option-${index}`]: null, options: null }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const questionErr = validateRequired(question, 'Poll question');
    const option0Err = validateRequired(options[0], 'Option 1');
    const option1Err = validateRequired(options[1], 'Option 2');

    const validOptions = options.map(o => o.trim()).filter(Boolean);
    let optionsGeneralErr: string | null = null;
    if (validOptions.length < 2) {
      optionsGeneralErr = 'At least 2 non-empty options are required.';
    }

    if (questionErr || option0Err || option1Err || optionsGeneralErr) {
      const newErrors = {
        question: questionErr,
        'option-0': option0Err,
        'option-1': option1Err,
        options: optionsGeneralErr
      };
      setErrors(newErrors);
      focusFirstInvalidField(['poll-question', 'poll-opt-0', 'poll-opt-1'], newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await authService.createPoll(question.trim(), validOptions);
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      setErrors({ question: (error as Error).message || 'Failed to create poll' });
      return;
    }

    setQuestion('');
    setOptions(['', '']);
    setErrors({});
    setIsSubmitting(false);
    onPollCreated();
  };

  return (
    <Card className="mb-6 border-primary/20">
      <CardContent className="pt-6">
        <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Create New Poll
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <FieldLabel htmlFor="poll-question" required>
              Poll Question
            </FieldLabel>
            <Input
              id="poll-question"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (errors.question) setErrors(prev => ({ ...prev, question: null }));
              }}
              placeholder="e.g., When should we have the alumni meet?"
              aria-required="true"
              aria-invalid={Boolean(errors.question)}
              aria-describedby={errors.question ? "poll-question-error" : undefined}
              className={`mt-1 ${errors.question ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            />
            <FieldError id="poll-question-error" error={errors.question} />
          </div>

          <div className="space-y-2">
            <FieldLabel required>
              Options (min 2, max 5)
            </FieldLabel>
            {options.map((option, index) => (
              <div key={index} className="space-y-1">
                <div className="flex gap-2">
                  <Input
                    id={`poll-opt-${index}`}
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}${index < 2 ? ' *' : ' (Optional)'}`}
                    aria-required={index < 2 ? "true" : undefined}
                    aria-invalid={Boolean(errors[`option-${index}`])}
                    className={errors[`option-${index}`] ? 'border-destructive focus-visible:ring-destructive' : ''}
                  />
                  {options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                      className="text-red-500 shrink-0"
                      aria-label={`Remove option ${index + 1}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <FieldError error={errors[`option-${index}`]} />
              </div>
            ))}
            <FieldError error={errors.options} />
            
            {options.length < 5 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Option
              </Button>
            )}
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary"
            disabled={!question.trim() || options.filter(o => o.trim()).length < 2 || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Poll'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};